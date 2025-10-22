'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { useRouter, usePathname } from 'next/navigation';

import * as authService from '@/features/auth/services/authService';
import * as userService from '@/features/user/services/userService';
import type { UserProfile } from '@/types';
import { useToast } from '@/components/ui/use-toast'; // Import useToast

// --- Interfaces y Tipos ---

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  realUserProfile: UserProfile | null;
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
  const [loading, setLoading] = useState(true); // Empieza cargando
  const [impersonatedUser, setImpersonatedUser] = useState<UserProfile | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  // Efecto principal para manejar el estado de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        // Usuario autenticado en Firebase, ahora buscamos su perfil
        const unsubscribeProfile = userService.getUserProfileStream(authUser.uid, async (profile) => {
          if (profile) {
            // Perfil encontrado, estado de autenticación completo
            setUser(authUser);
            setRealUserProfile(profile);
            setLoading(false); // AHORA podemos dejar de cargar
          } else {
            // Esto puede pasar si el perfil se está creando por primera vez.
            // La llamada a getOrCreateUserProfile se encargará de ello.
            try {
              const newProfile = await userService.getOrCreateUserProfile(authUser);
              setUser(authUser);
              setRealUserProfile(newProfile);
            } catch (error) {
              console.error("Error al crear el perfil de usuario durante la suscripción:", error);
              await authService.logout();
            } finally {
              setLoading(false);
            }
          }
        });
        return () => unsubscribeProfile();
      } else {
        // No hay usuario autenticado en Firebase
        setUser(null);
        setRealUserProfile(null);
        setImpersonatedUser(null);
        setLoading(false); // Dejamos de cargar
      }
    });
    return () => unsubscribe();
  }, []);

  // Efecto secundario para manejar las redirecciones
  useEffect(() => {
    // No hacer absolutamente nada mientras se determina el estado de auth
    if (loading) {
      return;
    }

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    // Si tenemos un usuario y estamos en una página de autenticación, vamos al dashboard
    if (user && realUserProfile && isAuthPage) {
      router.push('/dashboard');
    }

    // Si NO tenemos usuario y NO estamos en una página pública, vamos al login
    if (!user && !isAuthPage && pathname !== '/' && !pathname.startsWith('/feedback')) {
      router.push('/login');
    }
  }, [user, realUserProfile, loading, pathname, router]);


  // Efectos para completar los flujos de login (sin redirecciones aquí)
  useEffect(() => {
    const handleLoginFlows = async () => {
        try {
            // Maneja el resultado de la redirección de Google
            const userCredential = await authService.handleRedirectResult();
            if (userCredential) {
                // El onAuthStateChanged se encargará del resto
                return;
            }
            
            // Maneja el resultado del magic link
            if (authService.isMagicLinkSignIn()) {
                await authService.completeMagicLinkSignIn();
                 // El onAuthStateChanged se encargará del resto
            }
        } catch (error) {
            console.error("Error durante el flujo de inicio de sesión:", error);
            toast({
                title: "Error de inicio de sesión",
                description: error instanceof Error ? error.message : "Ocurrió un error desconocido.",
                variant: "destructive",
            });
        }
    };

    handleLoginFlows();
  }, [toast]);


  const signUp = async (email: string, pass: string, nombre: string) => {
    try {
      return await authService.signUpWithEmail(email, pass, nombre);
    } catch (error) {
       console.error("Error en el registro:", error);
       toast({ title: "Error en el registro", description: error instanceof Error ? error.message : "Error desconocido", variant: "destructive" });
       throw error;
    }
  }

  const googleSignIn = async () => {
    try {
      await authService.signInWithGoogle();
    } catch (error) {
      console.error("Error con Google Sign In:", error);
      toast({ title: "Error con Google", description: error instanceof Error ? error.message : "Error desconocido", variant: "destructive" });
    }
  };

  const magicLinkSignIn = async (email: string) => {
    try {
      await authService.sendMagicLink(email);
      toast({ title: "Enlace enviado", description: "¡Revisa tu correo! Te hemos enviado un enlace mágico para iniciar sesión." });
    } catch (error) {
      console.error("Error al enviar Magic Link:", error);
      toast({ title: "Error al enviar enlace", description: error instanceof Error ? error.message : "Error desconocido", variant: "destructive" });
    }
  };

  const logout = async () => {
    await authService.logout();
    setImpersonatedUser(null);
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
    realUserProfile, 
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
