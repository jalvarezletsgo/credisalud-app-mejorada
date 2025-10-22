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
    
    // --- INICIO DE LA CORRECCIÓN ---
    // 1. Hacemos una consulta más general que Firestore sí soporta eficientemente.
    // Buscamos todos los perfiles que son doctores y están activos.
    const q = query(
        profilesCollection, 
        where('role', '==', 'doctor'),
        where('doctorInfo.isActive', '==', true)
    );
    
    const querySnapshot = await getDocs(q);

    // 2. Filtramos los resultados manualmente en el servidor.
    // Esto es más robusto y compatible con la estructura de datos.
    const doctors = querySnapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as UserProfile))
      .filter(doc => 
        doc.doctorInfo?.specialty === specialtyName || doc.doctorInfo?.specialtySlug === slug
      )
      .map(doc => ({
        ...doc,
        uid: doc.id, 
        role: 'doctor',
        city: doc.doctorInfo?.city || 'N/A', 
        doctorInfo: {
            ...doc.doctorInfo,
            consultationPrice: Number(doc.doctorInfo?.consultationPrice || 0),
        },
        imageUrl: doc.imageUrl || `https://picsum.photos/seed/${doc.id}/100/100`,
      } as DoctorProfileForClient));
    // --- FIN DE LA CORRECCIÓN ---

    return {
      specialtyName: specialtyName,
      doctors: doctors,
    };
  } catch (error) {
    console.error(`[Server Action] Error al obtener doctores para la especialidad '${slug}':`, error);
    // No lanzar el error directamente para no romper el cliente, sino devolver un array vacío.
    return {
      specialtyName: null,
      doctors: [],
    };
  }
}
