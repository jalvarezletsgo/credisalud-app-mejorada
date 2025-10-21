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
    // Obtenemos el nombre de la especialidad para devolverlo, pero NO para la consulta principal
    const specialtyName = await getSpecialtyBySlug(slug);

    const profilesCollection = collection(db, 'profiles');
    
    // LA CONSULTA AHORA USA EL SLUG DIRECTAMENTE - ESTA ES LA CORRECCIÓN
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      // Se busca por el slug, que es más consistente y robusto.
      where('doctorInfo.specialtySlug', '==', slug) 
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        console.log(`[Server Action] No se encontraron doctores activos para el slug: ${slug}`);
    }

    const doctors: DoctorProfileForClient[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data() as UserProfile;
      
      return {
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
      } as DoctorProfileForClient;
    });

    return {
      specialtyName: specialtyName, // Lo devolvemos por si la UI lo necesita
      doctors: doctors,
    };
  } catch (error) {
    console.error(`[Server Action] Error al obtener doctores para la especialidad '${slug}':`, error);
    throw new Error('No se pudieron obtener los doctores desde el servidor.');
  }
}
