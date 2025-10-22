'use server';

import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // Importa la instancia singleton
import type { UserProfile, DoctorInfo } from '@/types';
import { getSpecialtyBySlug, type SpecialtySlug } from '@/features/specialties/services/specialtyService';

// Ajustamos la interfaz DoctorProfile para que coincida con lo que el cliente espera.
// El cliente buscará 'city' en la raíz, así que lo poblamos ahí.
export interface DoctorProfileForClient extends UserProfile {
  city: string;
}

interface DoctorsBySpecialtyResponse {
  specialtyName: string | null; // Mantenemos para posible uso futuro en UI
  doctors: DoctorProfileForClient[];
}

// FUNCIÓN CORREGIDA
export async function getDoctorsBySpecialtyForClient(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  try {
    const specialtyName = await getSpecialtyBySlug(slug);
    if (!specialtyName) {
      console.warn(`[Server Action] No se encontró una especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    const profilesCollection = collection(db, 'profiles');
    
    // Unificamos las dos posibles consultas en un solo array
    const queries = [
      query(profilesCollection, where('role', '==', 'doctor'), where('doctorInfo.isActive', '==', true), where('doctorInfo.specialtySlug', '==', slug)),
      query(profilesCollection, where('role', '==', 'doctor'), where('doctorInfo.isActive', '==', true), where('doctorInfo.specialty', '==', specialtyName))
    ];
    
    const querySnapshots = await Promise.all(queries.map(q => getDocs(q)));

    const doctorsMap = new Map<string, DoctorProfileForClient>();

    querySnapshots.forEach(snapshot => {
      snapshot.forEach(docSnapshot => {
        if (!doctorsMap.has(docSnapshot.id)) {
            const data = docSnapshot.data() as UserProfile;
            doctorsMap.set(docSnapshot.id, {
                ...data,
                id: docSnapshot.id,
                uid: docSnapshot.id, 
                role: 'doctor',
                city: data.doctorInfo?.city || 'N/A', 
                doctorInfo: {
                    ...data.doctorInfo,
                    consultationPrice: Number(data.doctorInfo?.consultationPrice || 0),
                },
                imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnapshot.id}/100/100`,
            } as DoctorProfileForClient);
        }
      });
    });

    const doctors = Array.from(doctorsMap.values());

    return {
      specialtyName: specialtyName,
      doctors: doctors,
    };
  } catch (error) {
    console.error(`[Server Action] Error al obtener doctores para la especialidad '${slug}':`, error);
    throw new Error('No se pudieron obtener los doctores desde el servidor.');
  }
}
