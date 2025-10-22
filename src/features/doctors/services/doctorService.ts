// ESTE ARCHIVO HA QUEDADO OBSOLETO.

// La funcionalidad de `getDoctorsBySpecialty` ha sido reemplazada por una consulta
// directa en el componente `specialist-selector.tsx` para solucionar el error
// de obtención de datos.

// La funcionalidad de `getDoctorById` sigue activa para obtener perfiles individuales.

import { db } from '@/lib/firebase/config';
import { getDoc, doc } from 'firebase/firestore';
import type { UserProfile, DoctorInfo } from '@/types';

export interface DoctorProfile extends UserProfile {
  role: 'doctor';
  doctorInfo: DoctorInfo;
}


/**
 * Obtiene el perfil de un doctor específico por su ID (UID) desde Firestore.
 * Esta función SÓLO busca en la colección 'profiles'.
 * @param id El UID del doctor.
 * @returns Una promesa que resuelve al perfil del doctor o `null` si no se encuentra.
 */
export async function getDoctorById(id: string): Promise<DoctorProfile | null> {
  try {
    const docRef = doc(db, 'profiles', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists() || docSnap.data().role !== 'doctor') {
      console.warn(`No se encontró un doctor con el ID: ${id}`);
      return null;
    }

    const data = docSnap.data() as UserProfile;
    
    const doctor: DoctorProfile = {
      ...data,
      id: docSnap.id,
      role: 'doctor',
      doctorInfo: {
          ...(data.doctorInfo as DoctorInfo),
          consultationPrice: Number(data.doctorInfo?.consultationPrice || 0),
      },
      imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnap.id}/128/128`,
    };

    return doctor;

  } catch (error) {
    console.error(`Error al obtener el doctor con ID '${id}' desde Firestore:`, error);
    throw new Error('No se pudo obtener la información del doctor.');
  }
}
