'use server';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { getSpecialtyBySlug, type SpecialtySlug } from '@/features/specialties/services/specialtyService';

// La información del doctor que se expone al cliente es un subconjunto seguro.
export interface DoctorProfileForClient {
  id: string;
  nombre: string;
  apellido: string;
  imageUrl: string | null;
  city: string; 
  doctorInfo: {
      specialty: string;
      consultationPrice: number;
      clinicAddress?: string;
  };
}


interface DoctorsBySpecialtyResponse {
  specialtyName: string | null;
  doctors: DoctorProfileForClient[];
}

export async function getDoctorsBySpecialtyForClient(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  try {
    const specialtyName = await getSpecialtyBySlug(slug);
    if (!specialtyName) {
      console.warn(`[Server Action] No se encontró una especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    const profilesCollection = collection(db, 'profiles');
    
    // CORRECCIÓN DRÁSTICA: Usar 'specialty' (nombre) en lugar de 'specialtySlug'.
    // Esto es menos ideal para el rendimiento a gran escala, pero es infinitamente más robusto
    // contra inconsistencias de datos, que es nuestro problema actual.
    const q = query(
        profilesCollection, 
        where('role', '==', 'doctor'),
        where('doctorInfo.isActive', '==', true),
        where('doctorInfo.specialty', '==', specialtyName) // <-- ¡EL CAMBIO CLAVE!
    );
    
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.warn(`[Server Action] No se encontraron doctores activos para la especialidad: ${specialtyName}`);
        return { specialtyName: specialtyName, doctors: [] };
    }

    const doctors: DoctorProfileForClient[] = querySnapshot.docs.map(doc => {
      const data = doc.data() as UserProfile;
      return {
        id: doc.id,
        nombre: data.nombre || '',
        apellido: data.apellido || '',
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${doc.id}/100/100`,
        city: data.doctorInfo?.city || 'Ciudad no especificada',
        doctorInfo: {
            specialty: data.doctorInfo?.specialty || 'Especialidad no especificada',
            consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
            clinicAddress: data.doctorInfo?.clinicAddress || 'Consultorio no especificado',
        },
      };
    });

    return {
      specialtyName: specialtyName,
      doctors: doctors,
    };
  } catch (error) {
    console.error(`[Server Action] Error al obtener doctores para la especialidad '${slug}':`, error);
    // Devuelve un array vacío en caso de error para no romper el cliente.
    return {
      specialtyName: null,
      doctors: [],
    };
  }
}
