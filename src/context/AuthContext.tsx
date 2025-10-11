'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';
import { doc, setDoc, onSnapshot, Timestamp } from 'firebase/firestore';
import type { UserProfile } from '@/types';

// Define el UID del administrador. En una aplicación real, esto se manejaría de forma más segura.
const ADMIN_UID = 'P9pLzSM43dQz8w73yI31Z5b6T3E2'; // Reemplaza con un UID de un usuario de prueba que será admin

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (email: string, pass: string, firstName: string, lastName: string) => Promise<any>;
  signIn: (email: string, pass: string) => Promise<any>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setLoading(true);
      if (user) {
        setUser(user);
        const profileRef = doc(db, 'profiles', user.uid);
        const unsubscribeProfile = onSnapshot(profileRef, (docSnap) => {
          if (docSnap.exists()) {
            const profileData = docSnap.data() as UserProfile;
            setUserProfile(profileData);
            setIsAdmin(profileData.role === 'admin');
          }
          setLoading(false);
        }, (error) => {
          console.error("Error fetching user profile:", error);
          setUser(null);
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setUser(null);
        setUserProfile(null);
        setIsAdmin(false);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const signUp = async (email: string, pass: string, firstName: string, lastName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;
    
    const profileRef = doc(db, "profiles", user.uid);
    const isAdminUser = user.uid === ADMIN_UID;
    const newUserProfile: UserProfile = {
      email: user.email!,
      firstName,
      lastName,
      role: isAdminUser ? 'admin' : 'patient',
      createdAt: Timestamp.now(),
      crediPulse: 25, // Inicializar Credi-Pulso con 25 puntos por registro completo
    };

    await setDoc(profileRef, newUserProfile);
    setUserProfile(newUserProfile); // Set profile immediately after creation
    setIsAdmin(isAdminUser);

    return userCredential;
  }

  const signIn = (email: string, pass: string) => {
    return signInWithEmailAndPassword(auth, email, pass);
  }

  const logOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const value = {
    user,
    userProfile,
    loading,
    isAdmin,
    signUp,
    signIn,
    logOut,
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
