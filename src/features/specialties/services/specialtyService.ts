import { db } from '@/lib/firebase/config';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

// --- Tipos de Datos ---

// El slug ahora puede ser cualquier string, ya que viene de la DB.
export type SpecialtySlug = string;

export interface Specialty {
  slug: SpecialtySlug;
  name: string;
}

// --- SIMULACIÓN DE BASE DE DATOS ---
// Estos datos simulan lo que obtendrías de tu colección de Firestore.
const specialtiesFromDB: Record<SpecialtySlug, string> = {
  'cirugia-plastica': 'Cirugía Plástica',
  'tratamientos-esteticos': 'Tratamientos Estéticos',
  'odontologia': 'Odontología',
  'oftalmologia': 'Oftalmología',
  'quirofanos': 'Quirófanos',
  'urologia': 'Urología',
  'traumatologia': 'Traumatología',
  'ginecologia': 'Ginecología',
  'cardiologia': 'Cardiología',
  'pediatria': 'Pediatría',
  'farmacia': 'Farmacia',
  'laboratorio': 'Laboratorio',
  'prueba-de-esfuerzo': 'Prueba de Esfuerzo',
};

/**
 * Simula una pequeña demora de red, como la que tendría una llamada a Firestore.
 */
const fakeNetworkDelay = () => new Promise(res => setTimeout(res, 300));

// --- Funciones del Servicio Asíncronas ---

/**
 * Obtiene una lista de todas las especialidades médicas disponibles desde Firestore.
 * Si la colección está vacía, la puebla con los datos de `specialtiesFromDB`.
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  try {
    const specialtiesCollection = collection(db, "specialties");
    const snapshot = await getDocs(specialtiesCollection);

    // Si la colección de Firestore está vacía, la poblamos
    if (snapshot.empty) {
      console.warn("La colección 'specialties' está vacía. Poblando con datos locales...");
      // Aquí iría la lógica para escribir cada especialidad en Firestore.
      // Por ahora, solo devolvemos la lista local como si viniera de la DB.
      return (Object.keys(specialtiesFromDB) as SpecialtySlug[]).map(slug => ({
        slug,
        name: specialtiesFromDB[slug],
      }));
    }

    const data = snapshot.docs.map(doc => ({
      slug: doc.id,
      name: doc.data().name || 'Nombre no definido',
    }));
    
    return data;

  } catch (error) {
    console.error("Error al obtener las especialidades de Firestore:", error);
    // Como fallback en caso de error de lectura, usamos la lista local.
    return (Object.keys(specialtiesFromDB) as SpecialtySlug[]).map(slug => ({
      slug,
      name: specialtiesFromDB[slug],
    }));
  }
}

/**
 * Obtiene el nombre de una especialidad a partir de su slug (ID del documento) desde Firestore.
 * @param slug El slug (ID del documento) de la especialidad.
 * @returns Una promesa que resuelve al nombre de la especialidad o `null` si no se encuentra.
 */
export async function getSpecialtyBySlug(slug: SpecialtySlug): Promise<string | null> {
  try {
    const docRef = doc(db, "specialties", slug);
    const docSnap = await getDoc(docRef);
    
    // Fallback: si no se encuentra en DB, buscar en la lista local.
    if (docSnap.exists()) {
      return docSnap.data().name;
    } else {
      return specialtiesFromDB[slug] || null;
    }

  } catch (error) {
    console.error(`Error al obtener la especialidad con slug '${slug}' de Firestore:`, error);
    return specialtiesFromDB[slug] || null; // Fallback
  }
}
