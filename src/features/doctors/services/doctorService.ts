
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { 
  getAllSpecialties, 
  getSpecialtyBySlug as getSpecialtyNameBySlug,
  type Specialty,
  type SpecialtySlug 
} from '@/features/specialties/services/specialtyService';

// --- Tipos de Datos (Reflejo de Firestore según la "chuleta") ---
export interface DoctorProfile {
  id: string; // UID del documento
  nombre: string;
  apellido: string;
  email: string;
  role: 'doctor';
  city: string; // Campo de ciudad en el nivel superior
  doctorInfo: {
    specialty: string; // Nombre completo de la especialidad
    medicalLicense: string;
    consultationPrice: number;
    clinicAddress: string;
    isActive: boolean;
    consultationDays: string[];
    consultationStartHour: number;
    consultationEndHour: number;
    city: string; // También existe aquí, mantenemos consistencia
  };
  googleCalendarEmail?: string;
  socialMedia?: {
    instagram?: string;
    tiktok?: string;
  };
  imageUrl?: string;
}

// --- Funciones del Servicio Asíncronas (Conectadas a Firestore) ---

interface DoctorsBySpecialtyResponse {
  specialtyName: string | null;
  doctors: DoctorProfile[];
}

/**
 * Obtiene los doctores activos para una especialidad específica desde Firestore.
 * @param slug El slug de la especialidad (ej: 'cirugia-plastica').
 * @returns Una promesa que resuelve a un objeto con el nombre de la especialidad y la lista de doctores.
 */
export async function getDoctorsBySpecialty(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  try {
    // 1. Obtener el nombre de la especialidad correspondiente al slug
    const specialtyName = await getSpecialtyNameBySlug(slug);

    if (!specialtyName) {
      console.warn(`No se encontró una especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    // 2. Construir la consulta a Firestore usando el NOMBRE de la especialidad
    const profilesCollection = collection(db, 'profiles');
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialty', '==', specialtyName) // CORRECCIÓN: Filtrar por el nombre
    );

    // 3. Ejecutar la consulta
    const querySnapshot = await getDocs(q);

    // 4. Mapear los resultados a la interfaz DoctorProfile
    const filteredDoctors: DoctorProfile[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data();
      
      // Lógica de fallback para la imagen
      let imageUrl = data.imageUrl || 'https://picsum.photos/seed/doctor-placeholder/100/100';

      // SOLUCIÓN DEFINITIVA: Forzar la imagen correcta para los doctores especificados
      if (data.nombre === 'Warner' && data.apellido === 'Martinez') {
        imageUrl = 'https://lh3.googleusercontent.com/p/AF1QipMeRxQnveEMEjcAFft7OgzWDSJGDR_AibhiGFWi=s680-w680-h510-rw';
      }
      if (data.nombre === 'Luis' && data.apellido === 'Soto') {
        imageUrl = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUzHVuVb5nOzjgLQgFRw0GKIYUPxea9qmw9Q&s';
      }

      return {
        id: docSnapshot.id,
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
        role: 'doctor',
        city: data.city, // Usar el campo city del nivel superior
        doctorInfo: {
            ...data.doctorInfo,
            consultationPrice: Number(data.doctorInfo.consultationPrice) || 0,
        },
        imageUrl: imageUrl,
      } as DoctorProfile;
    });

    return {
      specialtyName: specialtyName,
      doctors: filteredDoctors,
    };

  } catch (error) {
    console.error(`Error al obtener doctores de Firestore para la especialidad '${slug}':`, error);
    throw new Error('No se pudieron obtener los doctores desde la base de datos.');
  }
}

/**
 * Obtiene el perfil de un doctor específico por su ID (UID) desde Firestore.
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

    const data = docSnap.data();
    
    // Lógica de fallback para la imagen
    let imageUrl = data.imageUrl || 'https://picsum.photos/seed/doctor-placeholder/128/128';
    
    // SOLUCIÓN DEFINITIVA: Forzar la imagen correcta para los doctores especificados
    if (data.nombre === 'Warner' && data.apellido === 'Martinez') {
        imageUrl = 'https://lh3.googleusercontent.com/p/AF1QipMeRxQnveEMEjcAFft7OgzWDSJGDR_AibhiGFWi=s680-w680-h510-rw';
    }
    if (data.nombre === 'Luis' && data.apellido === 'Soto') {
        imageUrl = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUzHVuVb5nOzjgLQgFRw0GKIYUPxea9qmw9Q&s';
    }

    const doctor: DoctorProfile = {
      id: docSnap.id,
      nombre: data.nombre,
      apellido: data.apellido,
      email: data.email,
      role: 'doctor',
      city: data.city,
      doctorInfo: {
          ...data.doctorInfo,
          consultationPrice: Number(data.doctorInfo.consultationPrice) || 0,
      },
      imageUrl: imageUrl,
    };

    return doctor;

  } catch (error) {
    console.error(`Error al obtener el doctor con ID '${id}' desde Firestore:`, error);
    throw new Error('No se pudo obtener la información del doctor.');
  }
}
