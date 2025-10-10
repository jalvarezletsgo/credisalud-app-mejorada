
'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut as firebaseSignOut, sendSignInLinkToEmail } from "firebase/auth";
import { doc, getDoc, setDoc, Firestore, Timestamp } from "firebase/firestore"; // Import Timestamp
import { getFunctions, Functions } from "firebase/functions";
import { auth, db } from "@/firebase/config";

// --- TIPOS ---
type UserRole = 'admin' | 'client' | 'seller' | 'doctor' | 'new_user' | null;

interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  crediPulse?: number; // Puntuación de gamificación
  credipulseLevel?: string; // Nivel actual de gamificación
  createdAt?: Timestamp; // Fecha de creación
  [key: string]: any; 
}

interface FirebaseContextType {
  user: UserProfile | null;
  loading: boolean;
  firestore: Firestore;
  functions: Functions;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  sendMagicLink: (email: string) => Promise<void>;
  completeMagicLinkSignIn: (url: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

// --- HOOK useAuth ---
function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const functions = getFunctions();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, "profiles", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUser({ uid: firebaseUser.uid, ...userDoc.data() } as UserProfile);
        } else {
          // Si el perfil no existe, lo creamos con los valores de gamificación iniciales.
          const newUserProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: 'client', 
            crediPulse: 0, // Punto de inicio de la gamificación
            credipulseLevel: 'Nuevo Amigo', // Nivel inicial
            createdAt: Timestamp.now(),
          };
          await setDoc(userDocRef, newUserProfile);
          setUser(newUserProfile);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };
  
  const sendMagicLink = (email: string) => {
    const actionCodeSettings = {
      url: `${window.location.origin}/finish-login`,
      handleCodeInApp: true,
    };
    return sendSignInLinkToEmail(auth, email, actionCodeSettings);
  };
  
  const completeMagicLinkSignIn = async (url: string) => {
    let email = window.localStorage.getItem('emailForSignIn');
    if (!email) {
      email = window.prompt('Por favor, proporciona tu correo electrónico para la confirmación.');
    }
    if (email) {
        // Esta función no devuelve un UserCredential directamente,
        // el estado se actualizará a través del onAuthStateChanged listener.
        await sendSignInLinkToEmail(auth, email, { url: window.location.href, handleCodeInApp: true });
        window.localStorage.removeItem('emailForSignIn');
    } else {
        throw new Error("No se pudo obtener el correo electrónico para completar el inicio de sesión.");
    }
  };


  return { user, loading, firestore: db, functions, signInWithGoogle, signOut, sendMagicLink, completeMagicLinkSignIn };
}

// --- PROVEEDOR ---
export function FirebaseProvider({ children }: { children: ReactNode }) {
    const authData = useAuth();
    return (
        <FirebaseContext.Provider value={authData}>
            {children} 
        </FirebaseContext.Provider>
    );
}

// --- HOOK PÚBLICO ---
export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error("useFirebase debe ser usado dentro de un FirebaseProvider");
  }
  return context;
};
