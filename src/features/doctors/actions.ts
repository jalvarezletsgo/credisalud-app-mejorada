'use server';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
// CORRECCIÓN: Importar la función con la sintaxis de importación nombrada.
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
  // 1. OBTENER EL NOMBRE DE LA ESPECIALIDAD (AHORA SÍNCRONO)
  // CORRECCIÓN: Llamar a la función correctamente.
  const specialtyName = getSpecialtyBySlug(slug);

  if (!specialtyName) {
    console.warn(`[Server Action] No se encontró una especialidad para el slug: ${slug}`);
    return { specialtyName: null, doctors: [] };
  }

  try {
    // 2. CONSTRUIR LA CONSULTA A LA BASE DE DATOS
    const profilesCollection = collection(db, 'profiles');
    const q = query(
        profilesCollection, 
        where('role', '==', 'doctor'),
        where('doctorInfo.isActive', '==', true),
        where('doctorInfo.specialtySlug', '==', slug)
    );
    
    const querySnapshot = await getDocs(q);

    // 3. PROCESAR LOS RESULTADOS
    if (querySnapshot.empty) {
        console.warn(`[Server Action] No se encontraron doctores activos para la especialidad con slug: ${slug}`);
        return { specialtyName: specialtyName, doctors: [] };
    }

    const doctorsForClient: DoctorProfileForClient[] = querySnapshot.docs.map(doc => {
      const data = doc.data() as UserProfile;
      return {
        id: doc.id,
        nombre: data.nombre || '',
        apellido: data.apellido || '',
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${doc.id}/100/100`,
        city: data.doctorInfo?.city || 'Ciudad no especificada',
        doctorInfo: {
            specialty: data.doctorInfo?.specialty || specialtyName,
            consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
            clinicAddress: data.doctorInfo?.clinicAddress || 'Consultorio no especificado',
        },
      };
    });

    return {
      specialtyName: specialtyName,
      doctors: doctorsForClient,
    };

  } catch (error) {
    console.error(`[Server Action] Error catastrófico al obtener doctores para '${slug}':`, error);
    return {
      specialtyName: specialtyName,
      doctors: [],
    };
  }
}
