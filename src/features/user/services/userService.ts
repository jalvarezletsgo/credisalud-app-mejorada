import { doc, getDoc, setDoc, Timestamp, onSnapshot, Unsubscribe, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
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
 * @param additionalData Datos adicionales para la creación, como el nombre y apellido del formulario de registro.
 * @returns Una promesa que resuelve con el perfil del usuario.
 */
export const getOrCreateUserProfile = async (user: User, additionalData?: { nombre?: string, apellido?: string }): Promise<UserProfile> => {
  const profileRef = doc(db, 'profiles', user.uid);
  const docSnap = await getDoc(profileRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  
  console.log(`Creando nuevo perfil para el usuario: ${user.uid}`);
  
  let nombre, apellido;

  if (additionalData?.nombre) {
    nombre = additionalData.nombre;
    apellido = additionalData.apellido || '';
  } else if (user.displayName) {
    const nameParts = user.displayName.trim().split(/\s+/);
    nombre = nameParts.shift() || '';
    apellido = nameParts.join(' ');
  } else {
    nombre = user.email?.split('@')[0] || 'Usuario Anónimo';
    apellido = '';
  }

  const referralCode = generateReferralCode(nombre);

  const newUserProfile: Omit<UserProfile, 'id'> = {
    uid: user.uid,
    email: user.email!,
    nombre: nombre,
    apellido: apellido,
    role: user.email === SUPER_ADMIN_EMAIL ? 'superadmin' : 'patient',
    createdAt: Timestamp.now(),
    crediPulse: 10,
    referralCode: referralCode,
    imageUrl: user.photoURL || null, // Guardar la foto de perfil inicial si viene de Google
    doctorInfo: {
        isActive: false,
        consultationPrice: 0,
        consultationStartHour: 8,
        consultationEndHour: 17,
        consultationDays: [],
    }
  };
  
  await setDoc(profileRef, newUserProfile);
  return { ...newUserProfile, id: user.uid };
};

/**
 * Obtiene el perfil de un usuario específico desde Firestore por su ID.
 * @param uid El ID del usuario.
 * @returns Una promesa que resuelve con el perfil del usuario o null si no se encuentra.
 */
export const getUserProfileById = async (uid: string): Promise<UserProfile | null> => {
    if (!uid) return null;
    const profileRef = doc(db, 'profiles', uid);
    const docSnap = await getDoc(profileRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as UserProfile;
    }
    return null;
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
            callback(null);
        }
    });

    return unsubscribe;
};

/**
 * Sube una imagen de perfil a Firebase Storage y devuelve la URL pública.
 * @param uid El ID del usuario para organizar el almacenamiento.
 * @param file El archivo de imagen a subir.
 * @returns La URL de descarga pública de la imagen.
 */
export const uploadProfilePicture = async (uid: string, file: File): Promise<string> => {
    if (!uid || !file) {
        throw new Error("Se requiere el ID de usuario y el archivo.");
    }
    
    const storage = getStorage();
    const imageRef = ref(storage, `profile-pictures/${uid}`);

    try {
        const snapshot = await uploadBytes(imageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return downloadURL;
    } catch (error) {
        console.error("Error al subir la imagen a Firebase Storage:", error);
        throw new Error("No se pudo subir la imagen.");
    }
};

/**
 * Actualiza el campo imageUrl en el perfil de un usuario en Firestore.
 * @param uid El ID del usuario.
 * @param imageUrl La nueva URL de la imagen.
 */
export const updateUserProfileImage = async (uid: string, imageUrl: string): Promise<void> => {
    if (!uid || !imageUrl) {
        throw new Error("Se requiere el ID de usuario y la URL de la imagen.");
    }
    
    const profileRef = doc(db, 'profiles', uid);

    try {
        await updateDoc(profileRef, { imageUrl: imageUrl });
    } catch (error) {
        console.error("Error al actualizar la URL de la imagen en Firestore:", error);
        throw new Error("No se pudo actualizar el perfil con la nueva imagen.");
    }
};
