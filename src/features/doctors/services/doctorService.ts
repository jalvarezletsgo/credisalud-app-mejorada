
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { 
  getAllSpecialties, 
  type SpecialtySlug 
} from '@/features/specialties/services/specialtyService';

// --- Tipos de Datos (Reflejo de Firestore) ---
// Estructura actualizada para coincidir con la info que me diste
export interface DoctorProfile {
  id: string; // UID del documento
  nombre: string;
  apellido: string;
  email: string;
  role: 'doctor';
  city: string; // CORRECCIÓN: El campo city está en el nivel superior
  doctorInfo: {
    specialtySlug: SpecialtySlug; // Usaremos el slug para la consulta
    specialty: string;
    medicalLicense: string;
    consultationPrice: number;
    clinicAddress: string;
    isActive: boolean;
    consultationDays: string[];
    consultationStartHour: number;
    consultationEndHour: number;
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
    // 1. Mapear slug a nombre de especialidad (para devolver el nombre amigable)
    const specialties = await getAllSpecialties();
    const targetSpecialty = specialties.find(s => s.slug === slug);

    if (!targetSpecialty) {
      console.warn(`No se encontró una especialidad para el slug: ${slug}`);
      return { specialtyName: null, doctors: [] };
    }

    // 2. Construir la consulta a Firestore usando el SLUG para robustez
    const profilesCollection = collection(db, 'profiles');
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialtySlug', '==', slug) // CORRECTO: Filtrar por slug
    );

    // 3. Ejecutar la consulta
    const querySnapshot = await getDocs(q);

    // 4. Mapear los resultados
    const filteredDoctors: DoctorProfile[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data();
      return {
        id: docSnapshot.id,
        nombre: data.nombre,
        apellido: data.apellido,
        email: data.email,
        role: 'doctor',
        city: data.city, // CORRECCIÓN: Mapear el campo city del nivel superior
        doctorInfo: data.doctorInfo,
        imageUrl: data.imageUrl || '/logo.png', // Fallback a imagen por defecto
      } as DoctorProfile;
    });

    return {
      specialtyName: targetSpecialty.name,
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
    const doctor: DoctorProfile = {
      id: docSnap.id,
      nombre: data.nombre,
      apellido: data.apellido,
      email: data.email,
      role: 'doctor',
      city: data.city, // CORRECCIÓN: Mapear el campo city del nivel superior
      doctorInfo: data.doctorInfo,
      imageUrl: data.imageUrl || '/logo.png',
    };

    return doctor;

  } catch (error) {
    console.error(`Error al obtener el doctor con ID '${id}' desde Firestore:`, error);
    throw new Error('No se pudo obtener la información del doctor.');
  }
}
