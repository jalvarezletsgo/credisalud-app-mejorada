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
  user: User | null;                  // El objeto de usuario de Firebase Auth
  userProfile: UserProfile | null;      // Nuestro perfil de Firestore (puede ser el suplantado)
  loading: boolean;                     // ¿Estamos en proceso de autenticación inicial?
  isAdmin: boolean;                     // ¿El usuario LOGUEADO es 'admin' o 'superadmin'?
  isSuperAdmin: boolean;                // ¿El usuario LOGUEADO es 'superadmin'?
  
  // TODO: La suplantación se moverá a un contexto propio de administración
  impersonatedUser: UserProfile | null; 
  impersonateUser: (userToImpersonate: UserProfile) => void;
  stopImpersonating: () => void;

  // Funciones de autenticación simplificadas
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
  const [realUserProfile, setRealUserProfile] = useState<UserProfile | null>(null); // Perfil real del usuario logueado
  const [loading, setLoading] = useState(true);
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null); // TODO: Mover
  const router = useRouter();

  // Efecto principal: Escuchar cambios en el estado de autenticación de Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setLoading(true);
      if (authUser) {
        setUser(authUser);
        // Nos suscribimos al perfil REAL del usuario logueado.
        const unsubscribeProfile = userService.getUserProfileStream(authUser.uid, (profile) => {
          setRealUserProfile(profile);
          setLoading(false); // Dejamos de cargar cuando el perfil real llega
        });
        // Devolvemos la función de limpieza para el listener del perfil
        return () => unsubscribeProfile();
      } else {
        // Si no hay usuario, limpiamos todo el estado
        setUser(null);
        setRealUserProfile(null);
        setImpersonatedUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Efecto para el inicio de sesión con Magic Link
  useEffect(() => {
    const handleMagicLink = async () => {
      if (typeof window !== 'undefined' && authService.isMagicLinkSignIn()) {
        setLoading(true);
        try {
          await authService.completeMagicLinkSignIn();
          // La redirección y el estado del usuario se manejarán en el efecto onAuthStateChanged
          router.push('/dashboard');
        } catch (error) {
          console.error("Error al completar el inicio de sesión con Magic Link:", error);
          router.push('/login'); // Si falla, lo enviamos al login
        }
      }
    };
    handleMagicLink();
  }, [router]);

  // --- Funciones Expuestas por el Contexto ---
  const signUp = async (email: string, pass: string, nombre: string) => {
    const userCredential = await authService.signUpWithEmail(email, pass, nombre);
    // The onAuthStateChanged listener will handle the rest
    return userCredential;
  }

  const googleSignIn = async () => {
    try {
      const userCredential = await authService.signInWithGoogle();
      await userService.getOrCreateUserProfile(userCredential.user);
      router.push('/dashboard');
    } catch (error) {
      console.error("Error en el flujo de inicio de sesión con Google: ", error);
      // Aquí se podría mostrar una notificación al usuario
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
  
  // TODO: Mover lógica de suplantación a su propio contexto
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

  // --- Derivación de Estado ---

  const userProfile = impersonatedUser || realUserProfile;
  const isAdmin = !!realUserProfile && (realUserProfile.role === 'admin' || realUserProfile.role === 'superadmin');
  const isSuperAdmin = !!realUserProfile && realUserProfile.role === 'superadmin';

  // --- Valor del Contexto ---

  const value: AuthContextType = {
    user,
    userProfile, // Este es el perfil que la UI debe usar (puede ser el real o el suplantado)
    loading,
    isAdmin, // Esto siempre se basa en el usuario real
    isSuperAdmin, // Esto siempre se basa en el usuario real
    impersonatedUser,
    signUp,
    googleSignIn,
    magicLinkSignIn,
    logout,
    impersonateUser,
    stopImpersonating
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

// --- Hook Personalizado ---

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
