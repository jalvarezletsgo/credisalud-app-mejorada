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
  specialtyName: string | null;
  doctors: DoctorProfileForClient[];
}

export async function getDoctorsBySpecialtyForClient(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  try {
    const specialtyName = await getSpecialtyBySlug(slug);

    if (!specialtyName) {
      console.warn(`[Server Action] No se encontró especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    const profilesCollection = collection(db, 'profiles');
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialty', '==', specialtyName)
    );

    const querySnapshot = await getDocs(q);

    const doctors: DoctorProfileForClient[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data() as UserProfile;
      
      // Mapeo defensivo para asegurar que los datos correctos lleguen al cliente
      return {
        ...data,
        id: docSnapshot.id,
        uid: docSnapshot.id, // Aseguramos que uid también esté presente
        role: 'doctor',
        // El cliente busca 'city' en la raíz, así que lo leemos de doctorInfo y lo ponemos ahí
        city: data.doctorInfo?.city || 'N/A', 
        doctorInfo: {
          ...data.doctorInfo,
          // Aseguramos que el precio sea un número
          consultationPrice: Number(data.doctorInfo?.consultationPrice || 0),
        },
        // Fallback para la imagen de perfil
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnapshot.id}/100/100`,
      } as DoctorProfileForClient;
    });

    return {
      specialtyName: specialtyName,
      doctors: doctors,
    };
  } catch (error) {
    console.error(`[Server Action] Error al obtener doctores para la especialidad '${slug}':`, error);
    // Lanzar un error genérico para no exponer detalles de implementación al cliente.
    throw new Error('No se pudieron obtener los doctores desde el servidor.');
  }
}
