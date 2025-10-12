'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  User,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  isSignInWithEmailLink,
  signInWithEmailLink
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';
import { doc, setDoc, getDoc, onSnapshot, Timestamp } from 'firebase/firestore';
import type { UserProfile } from '@/types';

// El email del Super Administrador.
const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  impersonatedUser: UserProfile | null; // Estado para el usuario suplantado
  signUp: (email: string, pass: string, firstName: string, lastName: string) => Promise<any>;
  signIn: (email: string, pass: string) => Promise<any>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string) => Promise<void>;
  logOut: () => Promise<void>;
  impersonateUser: (userToImpersonate: UserProfile) => void; // Función para iniciar suplantación
  stopImpersonating: () => void; // Función para detener suplantación
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Función centralizada para obtener o crear un perfil de usuario.
const getOrCreateUserProfile = async (user: User): Promise<UserProfile> => {
  const profileRef = doc(db, 'profiles', user.uid);
  const docSnap = await getDoc(profileRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  } else {
    const [firstName, ...lastNameParts] = user.displayName?.split(' ') || ['', ''];
    const lastName = lastNameParts.join(' ');

    const newUserProfile: UserProfile = {
      id: user.uid,
      uid: user.uid,
      email: user.email!,
      nombre: firstName || '',
      apellido: lastName || '',
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 10,
    };

    await setDoc(profileRef, newUserProfile);
    return newUserProfile;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null);
  const router = useRouter();

  // --- LÓGICA DE SUPLANTACIÓN ---
  const impersonateUser = (userToImpersonate: UserProfile) => {
    if (isAdmin || isSuperAdmin) {
      setImpersonatedUser(userToImpersonate);
      router.push('/dashboard/patient-panel');
    } else {
      console.error("Solo los administradores pueden suplantar a otros usuarios.");
    }
  };

  const stopImpersonating = () => {
    setImpersonatedUser(null);
    router.push('/dashboard/admin/user-management');
  };
  // --- FIN LÓGICA DE SUPLANTACIÓN ---

  useEffect(() => {
    const handleMagicLinkSignIn = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        setLoading(true);
        let email = window.localStorage.getItem('emailForSignIn');
        if (!email) {
          email = window.prompt('Por favor, ingresa tu email para confirmar.');
        }
        try {
          if (email) {
            await signInWithEmailLink(auth, email, window.location.href);
            window.localStorage.removeItem('emailForSignIn');
            router.push('/dashboard');
          }
        } catch (error) {
          console.error("Error al iniciar sesión con Magic Link:", error);
          router.push('/login');
        } finally {
           setLoading(false);
        }
      }
    };
    handleMagicLinkSignIn();
  }, [router]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        const profile = await getOrCreateUserProfile(user);
        setUserProfile(profile);
        const isAdminRole = profile.role === 'admin' || profile.role === 'superadmin';
        setIsAdmin(isAdminRole);
        setIsSuperAdmin(profile.role === 'superadmin');
        setLoading(false);

        const profileRef = doc(db, 'profiles', user.uid);
        const unsubProfile = onSnapshot(profileRef, (docSnap) => {
          if (docSnap.exists()) {
            const updatedProfile = { id: docSnap.id, ...docSnap.data() } as UserProfile;
            setUserProfile(updatedProfile);
            const isAdminRole = updatedProfile.role === 'admin' || updatedProfile.role === 'superadmin';
            setIsAdmin(isAdminRole);
            setIsSuperAdmin(updatedProfile.role === 'superadmin');
          }
        });
        return () => unsubProfile();

      } else {
        setUser(null);
        setUserProfile(null);
        setIsAdmin(false);
        setIsSuperAdmin(false);
        setImpersonatedUser(null); // Limpiar suplantación al cerrar sesión
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, pass: string, nombre: string, apellido: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;
    const profileRef = doc(db, "profiles", user.uid);
    
    const newUserProfile: UserProfile = {
      id: user.uid,
      uid: user.uid,
      email: user.email!,
      nombre,
      apellido,
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 25,
    };

    await setDoc(profileRef, newUserProfile);
    setUserProfile(newUserProfile);
    setIsAdmin(newUserProfile.role === 'admin' || newUserProfile.role === 'superadmin');
    setIsSuperAdmin(newUserProfile.role === 'superadmin');
    return userCredential;
  }

  const signIn = (email: string, pass: string) => {
    return signInWithEmailAndPassword(auth, email, pass);
  }

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
    } catch (error) {
      console.error("Error during Google Sign-In: ", error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string) => {
    const actionCodeSettings = {
      url: `${window.location.origin}/login`,
      handleCodeInApp: true,
    };
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email);
    } catch (error) {
      console.error("Error sending sign-in link: ", error);
      throw error;
    }
  };

  const logOut = async () => {
    await signOut(auth);
    setImpersonatedUser(null); // Asegurarse de limpiar la suplantación
    router.push('/login');
  };

  // Si hay un usuario suplantado, el contexto devuelve sus datos. Si no, los del admin.
  const activeUser = impersonatedUser ? { uid: impersonatedUser.uid, email: impersonatedUser.email } as User : user;
  const activeUserProfile = impersonatedUser || userProfile;

  const value = {
    user: activeUser, // Devuelve el usuario suplantado si existe
    userProfile: activeUserProfile, // Devuelve el perfil suplantado si existe
    loading,
    isAdmin: !impersonatedUser && isAdmin, // Solo es admin si NO está suplantando
    isSuperAdmin: !impersonatedUser && isSuperAdmin, // Solo es superadmin si NO está suplantando
    impersonatedUser, // Exportamos el estado de suplantación
    signUp,
    signIn,
    signInWithGoogle,
    signInWithEmail,
    logOut,
    impersonateUser, // Exportamos la función para iniciar
    stopImpersonating, // Exportamos la función para detener
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
