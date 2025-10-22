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
    
    // =================================================================================
    // CORRECCIÓN FINAL: ESTRATEGIA DE FUERZA BRUTA
    // 1. Traer TODOS los doctores activos.
    // 2. Filtrar en el servidor. Esto es menos eficiente pero a prueba de fallos de índices.
    // =================================================================================
    const q = query(
        profilesCollection, 
        where('role', '==', 'doctor'),
        where('doctorInfo.isActive', '==', true)
    );
    
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.warn(`[Server Action] No se encontraron doctores activos en la base de datos.`);
        return { specialtyName: specialtyName, doctors: [] };
    }

    const allActiveDoctors = querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as UserProfile) }));

    // Filtrado manual en el servidor
    const filteredDoctors = allActiveDoctors.filter(doctor => 
        doctor.doctorInfo?.specialtySlug === slug || doctor.doctorInfo?.specialty === specialtyName
    );

    if (filteredDoctors.length === 0) {
        console.warn(`[Server Action] Después del filtro, no quedaron doctores para la especialidad: ${specialtyName}`);
        return { specialtyName: specialtyName, doctors: [] };
    }

    const doctorsForClient: DoctorProfileForClient[] = filteredDoctors.map(data => {
      return {
        id: data.id,
        nombre: data.nombre || '',
        apellido: data.apellido || '',
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${data.id}/100/100`,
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
      doctors: doctorsForClient,
    };
  } catch (error) {
    console.error(`[Server Action] Error catastrófico al obtener doctores para '${slug}':`, error);
    return {
      specialtyName: null,
      doctors: [],
    };
  }
}
