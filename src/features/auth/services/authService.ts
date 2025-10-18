
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  isSignInWithEmailLink,
  signInWithEmailLink,
  UserCredential
} from 'firebase/auth';
import { auth, db } from '@/lib/firebase/config';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import type { UserProfile } from '@/types';

// TODO: Mover a un archivo de utilidades más general en src/lib/utils.ts
const generateReferralCode = (nombre: string): string => {
  const nameParts = nombre.trim().split(/\s+/);
  const initials = (nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
      : nombre.substring(0, 2)
  ).toUpperCase();
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${initials}${randomPart}`;
};

// TODO: Mover a un archivo de configuración o variables de entorno
const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

/**
 * Registra un nuevo usuario con correo/contraseña y crea su perfil en Firestore.
 */
export const signUpWithEmail = async (email: string, pass: string, nombre: string): Promise<UserCredential> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;
  const profileRef = doc(db, "profiles", user.uid);
  
  // Esta lógica de creación de perfil se moverá a userService.ts
  const referralCode = generateReferralCode(nombre);
  const newUserProfile: Omit<UserProfile, 'id'> = {
    uid: user.uid,
    email: user.email!,
    nombre,
    role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
    createdAt: Timestamp.now(),
    crediPulse: 25, // CrediPulso inicial por registro
    referralCode,
  };

  await setDoc(profileRef, newUserProfile);
  return userCredential;
};

/**
 * Inicia sesión con correo electrónico y contraseña.
 */
export const signInWithEmail = (email: string, pass: string): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, pass);
};

/**
 * Inicia el flujo de inicio de sesión con Google.
 * Devuelve las credenciales del usuario para que el вызывающий código gestione el perfil y la redirección.
 */
export const signInWithGoogle = async (): Promise<UserCredential> => {
  const provider = new GoogleAuthProvider();
  return await signInWithPopup(auth, provider);
};

/**
 * Envía un enlace de inicio de sesión (Magic Link) al correo del usuario.
 */
export const sendMagicLink = async (email: string): Promise<void> => {
  const actionCodeSettings = {
    url: `${window.location.origin}/dashboard`, 
    handleCodeInApp: true,
  };
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  window.localStorage.setItem('emailForSignIn', email);
};

/**
 * Comprueba si la URL actual es un enlace de inicio de sesión.
 */
export const isMagicLinkSignIn = (): boolean => {
  return isSignInWithEmailLink(auth, window.location.href);
};

/**
 * Completa el proceso de inicio de sesión con Magic Link.
 */
export const completeMagicLinkSignIn = async (): Promise<UserCredential> => {
    let email = window.localStorage.getItem('emailForSignIn');
    if (!email) {
      // Esto es un fallback, idealmente el email siempre debería estar en localStorage.
      email = window.prompt('Por favor, ingresa tu email para completar el inicio de sesión.');
    }
    if (!email) throw new Error("No se pudo obtener el email para el inicio de sesión con Magic Link.");

    const userCredential = await signInWithEmailLink(auth, email, window.location.href);
    window.localStorage.removeItem('emailForSignIn');
    return userCredential;
}

/**
 * Cierra la sesión del usuario actual.
 */
export const logout = (): Promise<void> => {
  return signOut(auth);
};
