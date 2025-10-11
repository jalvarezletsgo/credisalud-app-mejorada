'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  getAuth, 
  onAuthStateChanged, 
  User, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  Auth
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';
import { doc, setDoc, getDoc, DocumentData } from 'firebase/firestore';

// Define el UID del administrador. En una aplicación real, esto se manejaría de forma más segura.
const ADMIN_UID = 'P9pLzSM43dQz8w73yI31Z5b6T3E2'; // Reemplaza con un UID de un usuario de prueba que será admin

interface UserProfile extends DocumentData {
  email: string;
  role: 'admin' | 'patient';
  crediPulse?: number;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (email: string, pass: string) => Promise<any>;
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
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const profileRef = doc(db, 'profiles', user.uid);
        const docSnap = await getDoc(profileRef);
        
        if (docSnap.exists()) {
          const profileData = docSnap.data() as UserProfile;
          setUserProfile(profileData);
          setIsAdmin(profileData.role === 'admin');
        } else {
           const isAdminUser = user.uid === ADMIN_UID;
           const newUserProfile: UserProfile = {
            email: user.email!,
            role: isAdminUser ? 'admin' : 'patient',
            createdAt: new Date(),
            crediPulse: 0, // Inicializar Credi-Pulso
           };
          await setDoc(profileRef, newUserProfile);
          setUserProfile(newUserProfile);
          setIsAdmin(isAdminUser);
        }
      } else {
        setIsAdmin(false);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, pass: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const user = userCredential.user;
    // Crea el perfil en Firestore después del registro
    const profileRef = doc(db, "profiles", user.uid);
    await setDoc(profileRef, {
      email: user.email,
      role: 'patient', // Todos los nuevos usuarios son pacientes por defecto
      createdAt: new Date(),
      crediPulse: 0, // Inicializar Credi-Pulso con 0 puntos
    });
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