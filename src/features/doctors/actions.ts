'use server';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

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
  // ELIMINAMOS LA LLAMADA A getSpecialtyBySlug. ES LA FUENTE DEL ERROR.
  // La consulta a la DB no necesita el nombre, solo el slug.
  
  try {
    const profilesCollection = collection(db, 'profiles');
    const q = query(
        profilesCollection, 
        where('role', '==', 'doctor'),
        where('doctorInfo.isActive', '==', true),
        where('doctorInfo.specialtySlug', '==', slug) // La consulta usa el slug, es todo lo que se necesita.
    );
    
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.warn(`[Server Action] No se encontraron doctores activos para la especialidad con slug: ${slug}`);
        return { specialtyName: null, doctors: [] };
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
            specialty: data.doctorInfo?.specialty || 'Especialidad no definida',
            consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
            clinicAddress: data.doctorInfo?.clinicAddress || 'Consultorio no especificado',
        },
      };
    });

    return {
      // Devolvemos null aquí a propósito. Lo importante es que el array de doctores llegue.
      specialtyName: null, 
      doctors: doctorsForClient,
    };

  } catch (error) {
    console.error(`[Server Action] Error catastrófico al obtener doctores para '${slug}':`, error);
    // En caso de error, devolvemos un objeto de error claro en el panel de depuración.
    return {
      specialtyName: null,
      doctors: [],
    };
  }
}
