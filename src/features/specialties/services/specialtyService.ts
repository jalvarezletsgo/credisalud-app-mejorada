import { db } from '@/lib/firebase/config';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

// --- Tipos de Datos ---

// El slug ahora puede ser cualquier string, ya que viene de la DB.
export type SpecialtySlug = string;

export interface Specialty {
  slug: SpecialtySlug;
  name: string;
}

// --- Funciones del Servicio Asíncronas (Conectadas a Firestore) ---

/**
 * Obtiene una lista de todas las especialidades médicas disponibles desde la colección 'specialties' en Firestore.
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  try {
    const specialtiesCollection = collection(db, "specialties");
    const snapshot = await getDocs(specialtiesCollection);

    if (snapshot.empty) {
      console.warn("La colección 'specialties' está vacía o no existe en Firestore.");
      return [];
    }

    const data = snapshot.docs.map(doc => ({
      slug: doc.id,
      name: doc.data().name || 'Nombre no definido', // Asume que cada doc tiene un campo 'name'
    }));
    
    return data;

  } catch (error) {
    console.error("Error al obtener las especialidades de Firestore:", error);
    // En caso de error, devolvemos un array vacío para no romper la UI.
    return [];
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
    
    return docSnap.exists() ? docSnap.data().name : null;

  } catch (error) {
    console.error(`Error al obtener la especialidad con slug '${slug}' de Firestore:`, error);
    return null;
  }
}
