import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs, getDoc, doc } from 'firebase/firestore';
import { 
  getSpecialtyBySlug as getSpecialtyNameBySlug,
  type SpecialtySlug 
} from '@/features/specialties/services/specialtyService';
import type { UserProfile, DoctorInfo, DayOfWeek } from '@/types';

// --- Tipos de Datos (Reflejo de Firestore) ---
// Usamos la interfaz unificada de 'types' y la extendemos si es necesario
export interface DoctorProfile extends UserProfile {
  role: 'doctor';
  doctorInfo: DoctorInfo;
}

// --- Funciones del Servicio Asíncronas (Conectadas a Firestore) ---

interface DoctorsBySpecialtyResponse {
  specialtyName: string | null;
  doctors: DoctorProfile[];
}

/**
 * Normaliza la información del doctor, asegurando que todos los campos requeridos tengan un valor por defecto.
 */
function normalizeDoctorInfo(doctorInfo: Partial<DoctorInfo> | undefined): DoctorInfo {
    const defaults: DoctorInfo = {
        specialty: '',
        medicalLicense: '',
        consultationPrice: 0,
        clinicAddress: '',
        isActive: false,
        consultationDays: [],
        consultationStartHour: 9, // 9 AM
        consultationEndHour: 17, // 5 PM
    };

    return {
        ...defaults,
        ...doctorInfo,
        consultationPrice: Number(doctorInfo?.consultationPrice) || 0,
    };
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

    // 2. Construir la consulta a Firestore
    const profilesCollection = collection(db, 'profiles');
    const q = query(
      profilesCollection,
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialty', '==', specialtyName)
    );

    // 3. Ejecutar la consulta
    const querySnapshot = await getDocs(q);

    // 4. Mapear los resultados
    const filteredDoctors: DoctorProfile[] = querySnapshot.docs.map(docSnapshot => {
      const data = docSnapshot.data() as UserProfile;
      
      return {
        ...(data as Omit<UserProfile, 'doctorInfo'>),
        id: docSnapshot.id,
        role: 'doctor',
        doctorInfo: normalizeDoctorInfo(data.doctorInfo),
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnapshot.id}/100/100`,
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

    const data = docSnap.data() as UserProfile;
    
    const doctor: DoctorProfile = {
      ...(data as Omit<UserProfile, 'doctorInfo'>),
      id: docSnap.id,
      role: 'doctor',
      doctorInfo: normalizeDoctorInfo(data.doctorInfo),
      imageUrl: data.imageUrl || `https://picsum.photos/seed/${docSnap.id}/128/128`,
    };

    return doctor;

  } catch (error) {
    console.error(`Error al obtener el doctor con ID '${id}' desde Firestore:`, error);
    throw new Error('No se pudo obtener la información del doctor.');
  }
}
