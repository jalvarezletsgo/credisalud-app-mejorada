'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { useRouter } from 'next/navigation';

import * as authService from '@/features/auth/services/authService';
import * as userService from '@/features/user/services/userService';
import type { UserProfile } from '@/types';

// --- Interfaces y Tipos ---

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  realUserProfile: UserProfile | null; // Perfil real del usuario autenticado
  loading: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  impersonatedUser: UserProfile | null;
  impersonateUser: (userToImpersonate: UserProfile) => void;
  stopImpersonating: () => void;
  signUp: (email: string, pass: string, nombre: string) => Promise<any>;
  googleSignIn: () => Promise<void>;
  magicLinkSignIn: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

// --- Creación del Contexto ---

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- Componente Provider ---

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [realUserProfile, setRealUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null);
  const router = useRouter();

  // Efecto para manejar el resultado de la redirección de Google
  useEffect(() => {
    const processRedirectResult = async () => {
        try {
            const userCredential = await authService.handleRedirectResult();
            if (userCredential && userCredential.user) {
                setLoading(true); 
                await userService.getOrCreateUserProfile(userCredential.user);
                router.push('/dashboard');
            }
        } catch (error) {
            console.error("Error al manejar el resultado de la redirección de Google:", error);
            setLoading(false);
        }
    };
    processRedirectResult();
  }, [router]);

  // Efecto para el estado de autenticación general
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        const unsubscribeProfile = userService.getUserProfileStream(authUser.uid, (profile) => {
          setUser(authUser);
          setRealUserProfile(profile);
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setUser(null);
        setRealUserProfile(null);
        setImpersonatedUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Efecto para el Magic Link
  useEffect(() => {
    const handleMagicLink = async () => {
      if (typeof window !== 'undefined' && authService.isMagicLinkSignIn()) {
        setLoading(true);
        try {
          await authService.completeMagicLinkSignIn();
          router.push('/dashboard');
        } catch (error) {
          console.error("Error al completar el inicio de sesión con Magic Link:", error);
          router.push('/login');
        }
      }
    };
    handleMagicLink();
  }, [router]);

  const signUp = async (email: string, pass: string, nombre: string) => {
    const userCredential = await authService.signUpWithEmail(email, pass, nombre);
    return userCredential;
  }

  const googleSignIn = async () => {
    try {
      await authService.signInWithGoogle(); // Ahora solo inicia la redirección
    } catch (error) {
      console.error("Error en el flujo de inicio de sesión con Google: ", error);
    }
  };

  const magicLinkSignIn = async (email: string) => {
    try {
      await authService.sendMagicLink(email);
      alert('¡Revisa tu correo! Te hemos enviado un enlace mágico para iniciar sesión.');
    } catch (error) {
      console.error("Error al enviar el Magic Link: ", error);
      alert('Hubo un error al enviar el enlace. Por favor, intenta de nuevo.');
    }
  };

  const logout = async () => {
    await authService.logout();
    setImpersonatedUser(null); 
    router.push('/login');
  };
  
  const impersonateUser = (userToImpersonate: UserProfile) => {
    if (isAdmin || isSuperAdmin) {
      setImpersonatedUser(userToImpersonate);
      router.push('/dashboard/patient-panel');
    }
  };

  const stopImpersonating = () => {
    setImpersonatedUser(null);
    router.push('/dashboard/admin/user-management');
  };

  const userProfile = impersonatedUser || realUserProfile;
  const isSuperAdmin = !!realUserProfile && realUserProfile.role === 'superadmin';
  const isAdmin = isSuperAdmin || (!!realUserProfile && realUserProfile.role === 'admin');

  const value: AuthContextType = {
    user,
    userProfile,
    realUserProfile, // Exponemos el perfil real
    loading,
    isAdmin,
    isSuperAdmin,
    impersonatedUser,
    signUp,
    googleSignIn,
    magicLinkSignIn,
    logout,
    impersonateUser,
    stopImpersonating
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// --- Hook Personalizado ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
