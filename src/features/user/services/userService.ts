
import { doc, getDoc, setDoc, Timestamp, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';

// TODO: Mover a un archivo de configuración o variables de entorno
const SUPER_ADMIN_EMAIL = 'presidencialetsgo@gmail.com';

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


/**
 * Obtiene el perfil de un usuario desde Firestore. Si no existe, lo crea.
 * @param user El objeto User de Firebase Auth.
 * @param additionalData Datos adicionales para la creación, como el nombre del formulario de registro.
 * @returns Una promesa que resuelve con el perfil del usuario.
 */
export const getOrCreateUserProfile = async (user: User, additionalData?: { nombre?: string }): Promise<UserProfile> => {
  const profileRef = doc(db, 'profiles', user.uid);
  const docSnap = await getDoc(profileRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  
  // El perfil no existe, así que lo creamos
  console.log(`Creando nuevo perfil para el usuario: ${user.uid}`);
  
  // CORRECCIÓN: Usar el nombre del formulario de registro si está disponible, si no, usar los fallbacks.
  const nombre = additionalData?.nombre || user.displayName || user.email?.split('@')[0] || 'Usuario Anónimo';
  const referralCode = generateReferralCode(nombre);

  const newUserProfile: Omit<UserProfile, 'id'> = {
    uid: user.uid,
    email: user.email!,
    nombre: nombre,
    apellido: '', // Se inicializa vacío para que el usuario lo complete después.
    role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
    createdAt: Timestamp.now(),
    crediPulse: 10, // CrediPulso inicial por inicio de sesión social
    referralCode: referralCode,
  };
  
  await setDoc(profileRef, newUserProfile);
  return { ...newUserProfile, id: user.uid };
};

/**
 * Escucha los cambios en un perfil de usuario en tiempo real.
 * @param uid El ID del usuario.
 * @param callback La función a llamar cada vez que el perfil cambie.
 * @returns Una función para cancelar la suscripción al listener.
 */
export const getUserProfileStream = (uid: string, callback: (profile: UserProfile | null) => void): Unsubscribe => {
    const profileRef = doc(db, 'profiles', uid);
    
    const unsubscribe = onSnapshot(profileRef, (docSnap) => {
        if (docSnap.exists()) {
            const profileData = { id: docSnap.id, ...docSnap.data() } as UserProfile;
            callback(profileData);
        } else {
            // El perfil podría no existir inmediatamente después del registro, esto es normal.
            callback(null);
        }
    });

    return unsubscribe;
};
