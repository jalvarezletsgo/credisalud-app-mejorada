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
  userProfile: UserProfile | null;      // Nuestro perfil de Firestore
  loading: boolean;                     // ¿Estamos en proceso de autenticación inicial?
  isAdmin: boolean;                     // ¿El usuario tiene rol de 'admin' o 'superadmin'?
  isSuperAdmin: boolean;                // ¿El usuario tiene rol de 'superadmin'?
  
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
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null); // TODO: Mover
  const router = useRouter();

  // Efecto principal: Escuchar cambios en el estado de autenticación de Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        // Una vez autenticado, obtenemos o creamos el perfil y nos suscribimos a sus cambios
        const profile = await userService.getOrCreateUserProfile(authUser);
        userService.getUserProfileStream(profile.id, (realtimeProfile) => {
          if (!impersonatedUser) { // Solo actualizamos si no estamos suplantando
            setUserProfile(realtimeProfile);
          }
        });
      } else {
        // Si no hay usuario, limpiamos todo el estado
        setUser(null);
        setUserProfile(null);
        setImpersonatedUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [impersonatedUser]); // Re-evaluar si cambia el estado de suplantación

  // Efecto para el inicio de sesión con Magic Link
  useEffect(() => {
    const handleMagicLink = async () => {
      if (authService.isMagicLinkSignIn()) {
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

  const activeProfile = impersonatedUser || userProfile;
  const isAdmin = !!activeProfile && (activeProfile.role === 'admin' || activeProfile.role === 'superadmin');
  const isSuperAdmin = !!activeProfile && activeProfile.role === 'superadmin';

  // --- Valor del Contexto ---

  const value: AuthContextType = {
    user,
    userProfile: activeProfile,
    loading,
    isAdmin: !impersonatedUser && isAdmin, // El admin real no puede estar suplantando
    isSuperAdmin: !impersonatedUser && isSuperAdmin,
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
