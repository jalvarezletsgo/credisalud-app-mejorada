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

// --- INICIO: Generador de Código de Referido ---
const generateReferralCode = (firstName: string, lastName: string): string => {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${initials}${randomPart}`;
};
// --- FIN: Generador de Código de Referido ---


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
    
    // --- INICIO: Usar el generador al crear perfil ---
    const referralCode = generateReferralCode(firstName, lastName);
    const newUserProfile: UserProfile = {
      id: user.uid,
      uid: user.uid,
      email: user.email!,
      nombre: firstName || '',
      apellido: lastName || '',
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 10,
      referralCode: referralCode, // Código generado añadido
    };
    // --- FIN: Usar el generador al crear perfil ---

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
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        // Usamos la función centralizada para obtener/crear el perfil
        const profile = await getOrCreateUserProfile(authUser);
        
        const unsubProfile = onSnapshot(doc(db, 'profiles', authUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            const realProfile = { id: docSnap.id, ...docSnap.data() } as UserProfile;
             if (!impersonatedUser) {
                setUserProfile(realProfile);
             }
            const isAdminRole = realProfile.role === 'admin' || realProfile.role === 'superadmin';
            setIsAdmin(isAdminRole);
            setIsSuperAdmin(realProfile.role === 'superadmin');
          }
        });
        
        setLoading(false);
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
  }, [impersonatedUser]);

  const signUp = async (email: string, pass: string, nombre: string, apellido: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;
    const profileRef = doc(db, "profiles", user.uid);
    
    // --- INICIO: Usar el generador en el registro ---
    const referralCode = generateReferralCode(nombre, apellido);
    const newUserProfile: UserProfile = {
      id: user.uid,
      uid: user.uid,
      email: user.email!,
      nombre,
      apellido,
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 25,
      referralCode, // Código generado añadido
    };
    // --- FIN: Usar el generador en el registro ---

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
      const result = await signInWithPopup(auth, provider);
      // Después de iniciar sesión, asegúrate de que el perfil exista.
      await getOrCreateUserProfile(result.user);
      router.push('/dashboard');
    } catch (error) {
      console.error("Error during Google Sign-In: ", error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string) => {
    const actionCodeSettings = {
      url: `${window.location.origin}/dashboard`, // Redirigir al dashboard tras confirmar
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

  // --- INICIO CORRECCIÓN ESTRUCTURAL DE SUPLANTACIÓN ---
  const activeUserProfile = impersonatedUser || userProfile;
  
  const activeUser = impersonatedUser
    ? {
        ...({} as User), // Empezar con un objeto User vacío para no heredar nada del admin
        uid: impersonatedUser.uid, // UID del suplantado
        email: impersonatedUser.email,
        displayName: `${impersonatedUser.nombre || ''} ${impersonatedUser.apellido || ''}`.trim(),
        // Simular otras propiedades de User si son necesarias en otras partes de la app
        providerId: 'password', // Simular un provider
        photoURL: null,
        emailVerified: true,
      } as User
    : user;
  // --- FIN CORRECCIÓN ESTRUCTURAL DE SUPLANTACIÓN ---

  const value = {
    user: activeUser, // Devuelve el usuario activo (real o suplantado)
    userProfile: activeUserProfile, // Devuelve el perfil activo
    loading,
    isAdmin: !impersonatedUser && isAdmin, // Admin solo si no está suplantando
    isSuperAdmin: !impersonatedUser && isSuperAdmin,
    impersonatedUser,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithEmail,
    logOut,
    impersonateUser,
    stopImpersonating,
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
