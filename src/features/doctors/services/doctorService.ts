
import { 
  getAllSpecialties, 
  type SpecialtySlug 
} from '@/features/specialties/services/specialtyService';

// --- Tipos de Datos (Reflejo de Firestore) ---

// Este tipo representa la estructura del documento de un doctor en la colección `profiles`
export interface DoctorProfile {
  id: string; // UID del documento
  nombre: string;
  apellido: string;
  email: string;
  role: 'doctor';
  specialty: string; // Ej: "Urología"
  doctorInfo: {
    specialty: string; // Se repite, usamos esta como la fuente principal
    medicalLicense: string;
    consultationPrice: number;
    clinicAddress: string;
    isActive: boolean;
    // ...y otros campos relevantes
  };
  // Añadimos un campo opcional para la URL de la imagen que construiremos
  imageUrl?: string;
}

// --- SIMULACIÓN DE LA BASE DE DATOS DE FIRESTORE ---
// Un array que simula la colección `profiles` con los datos que me proporcionaste.
const profilesFromDB: DoctorProfile[] = [
  {
    id: 'pOoaiWqu26TCjsCW87e9BCrjjQo1',
    nombre: 'Antonio José',
    apellido: 'Escobar Domínguez',
    email: 'urologoescobar@gmail.com',
    role: 'doctor',
    specialty: 'Urología', // Dato a nivel raíz
    doctorInfo: {
      specialty: 'Urología', // Dato anidado, fuente de verdad
      medicalLicense: 'MPPS 67890',
      consultationPrice: 57,
      clinicAddress: 'Hospital Clínicas Caracas',
      isActive: true,
    },
  },
  // Aquí se añadirían los otros perfiles de doctores de Firestore
  // Por ejemplo, el Dr. Warner, Dr. Soto, etc. cuando tengamos sus datos.
];

/** Simula una demora de red */
const fakeNetworkDelay = () => new Promise(res => setTimeout(res, 350));

// --- Funciones del Servicio Asíncronas (adaptadas a Firestore) ---

interface DoctorsBySpecialtyResponse {
  specialtyName: string | null;
  doctors: DoctorProfile[];
}

/**
 * Obtiene los doctores activos para una especialidad específica.
 * @param slug El slug de la especialidad (ej: 'urologia').
 * @returns Una promesa que resuelve a un objeto con el nombre de la especialidad y la lista de doctores.
 */
export async function getDoctorsBySpecialty(slug: SpecialtySlug): Promise<DoctorsBySpecialtyResponse> {
  await fakeNetworkDelay();

  // 1. Obtener todas las especialidades para mapear slug a nombre (ej: 'urologia' -> 'Urología')
  const specialties = await getAllSpecialties();
  const targetSpecialty = specialties.find(s => s.slug === slug);

  if (!targetSpecialty) {
    return { specialtyName: null, doctors: [] };
  }

  // 2. Filtrar los doctores de la "base de datos"
  // En Firestore, esto sería una consulta: where("doctorInfo.specialty", "==", targetSpecialty.name)
  const filteredDoctors = profilesFromDB.filter(profile => 
    profile.role === 'doctor' && 
    profile.doctorInfo.isActive &&
    profile.doctorInfo.specialty === targetSpecialty.name
  ).map(doc => ({...doc, imageUrl: '/img/doctors/doc-placeholder-m.jpg' })); // Añadir placeholder de imagen

  return {
    specialtyName: targetSpecialty.name,
    doctors: filteredDoctors,
  };
}

/**
 * Obtiene el perfil de un doctor específico por su ID (UID).
 * @param id El UID del doctor.
 * @returns Una promesa que resuelve al perfil del doctor o `null` si no se encuentra.
 */
export async function getDoctorById(id: string): Promise<DoctorProfile | null> {
  await fakeNetworkDelay();

  // En Firestore, esto sería: await getDoc(doc(db, "profiles", id));
  const doctor = profilesFromDB.find(profile => profile.id === id && profile.role === 'doctor');

  if (!doctor) {
    return null;
  }

  return {
    ...doctor,
    imageUrl: '/img/doctors/doc-placeholder-m.jpg' // Añadir placeholder de imagen
  };
}
