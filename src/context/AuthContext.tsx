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

const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

const generateReferralCode = (nombre: string): string => {
  const nameParts = nombre.trim().split(/\s+/);
  const initials = (nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
      : nombre.substring(0, 2)
  ).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${initials}${randomPart}`;
};

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  impersonatedUser: UserProfile | null;
  signUp: (email: string, pass: string, nombre: string) => Promise<any>;
  signIn: (email: string, pass: string) => Promise<any>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string) => Promise<void>;
  logOut: () => Promise<void>;
  impersonateUser: (userToImpersonate: UserProfile) => void;
  stopImpersonating: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getOrCreateUserProfile = async (user: User): Promise<UserProfile> => {
  const profileRef = doc(db, 'profiles', user.uid);
  const docSnap = await getDoc(profileRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  } else {
    const nombre = user.displayName || user.email?.split('@')[0] || 'Usuario Anónimo';
    const referralCode = generateReferralCode(nombre);
    const newUserProfile: Omit<UserProfile, 'id'> = {
      uid: user.uid,
      email: user.email!,
      nombre: nombre,
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 10,
      referralCode: referralCode,
    };
    await setDoc(profileRef, newUserProfile);
    return { ...newUserProfile, id: user.uid };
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
        setImpersonatedUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [impersonatedUser]);

  const signUp = async (email: string, pass: string, nombre: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;
    const profileRef = doc(db, "profiles", user.uid);
    
    const referralCode = generateReferralCode(nombre);
    const newUserProfile: Omit<UserProfile, 'id'> = {
      uid: user.uid,
      email: user.email!,
      nombre,
      role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 25,
      referralCode,
    };

    await setDoc(profileRef, newUserProfile);
    setUserProfile({ ...newUserProfile, id: user.uid });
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
      await getOrCreateUserProfile(result.user);
      router.push('/dashboard');
    } catch (error) {
      console.error("Error during Google Sign-In: ", error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string) => {
    const actionCodeSettings = {
      url: `${window.location.origin}/dashboard`, 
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
    setImpersonatedUser(null); 
    router.push('/login');
  };

  const activeUserProfile = impersonatedUser || userProfile;
  
  const activeUser = impersonatedUser
    ? {
        ...({} as User),
        uid: impersonatedUser.uid, 
        email: impersonatedUser.email,
        displayName: impersonatedUser.nombre || '',
        providerId: 'password', 
        photoURL: null,
        emailVerified: true,
      } as User
    : user;

  const value = {
    user: activeUser, 
    userProfile: activeUserProfile, 
    loading,
    isAdmin: !impersonatedUser && isAdmin, 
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
