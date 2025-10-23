
'use client';

import { db } from '@/lib/firebase/config';
import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';

// --- Tipos de Datos ---

// El slug ahora puede ser cualquier string, ya que viene de la DB.
export type SpecialtySlug = string;

export interface Specialty {
  slug: SpecialtySlug;
  name: string;
}

// --- FUENTE ÚNICA DE VERDAD ---
// Esta es nuestra lista maestra. El sistema se asegurará de que Firestore refleje esto.
const masterSpecialtiesList: Record<SpecialtySlug, string> = {
  'cirugia-plastica': 'Cirugía Plástica',
  'tratamientos-esteticos': 'Tratamientos Estéticos',
  'odontologia': 'Odontología',
  'oftalmologia': 'Oftalmología',
  'otorrinolaringologia': 'Otorrinolaringología',
  'quirofanos': 'Quirófanos',
  'urologia': 'Urología',
  'traumatologia': 'Traumatología',
  'ginecologia': 'Ginecología',
  'cardiologia': 'Cardiología',
  'pediatria': 'Pediatría',
  'farmacia': 'Farmacia',
  'laboratorio': 'Laboratorio',
  'prueba-de-esfuerzo': 'Prueba de Esfuerzo',
  'medicina-general': 'Medicina General',
  'neurologia': 'Neurología',
};

/**
 * Obtiene una lista de todas las especialidades médicas disponibles desde Firestore.
 * Si la colección en Firestore está incompleta, la puebla con los datos de `masterSpecialtiesList`.
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  try {
    const specialtiesCollection = collection(db, "specialties");
    const snapshot = await getDocs(specialtiesCollection);

    const existingSlugs = new Set(snapshot.docs.map(doc => doc.id));
    const missingSpecialties = Object.keys(masterSpecialtiesList).filter(slug => !existingSlugs.has(slug));

    // Si faltan especialidades, las creamos en un batch.
    if (missingSpecialties.length > 0) {
      console.warn(`Detectadas ${missingSpecialties.length} especialidades faltantes. Poblando Firestore...`);
      const batch = writeBatch(db);
      missingSpecialties.forEach(slug => {
        const specialtyRef = doc(db, "specialties", slug);
        batch.set(specialtyRef, { name: masterSpecialtiesList[slug] });
      });
      await batch.commit();
      console.log("¡Especialidades pobladas con éxito!");
    }

    // Leemos la lista completa y actualizada desde la fuente maestra.
    return (Object.keys(masterSpecialtiesList) as SpecialtySlug[]).map(slug => ({
      slug,
      name: masterSpecialtiesList[slug],
    })).sort((a, b) => a.name.localeCompare(b.name)); // Devolver ordenado alfabéticamente

  } catch (error) {
    console.error("Error crítico al obtener/poblar las especialidades de Firestore:", error);
    // Como fallback, usamos la lista maestra para no romper la UI.
    return (Object.keys(masterSpecialtiesList) as SpecialtySlug[]).map(slug => ({
      slug,
      name: masterSpecialtiesList[slug],
    })).sort((a, b) => a.name.localeCompare(b.name));
  }
}

/**
 * Obtiene el nombre de una especialidad a partir de su slug.
 * Esta función es ahora SÍNCRONA y busca en la lista maestra local.
 * @param slug El slug de la especialidad.
 * @returns El nombre de la especialidad o `null` si no se encuentra.
 */
export function getSpecialtyBySlug(slug: SpecialtySlug): string | null {
  // Búsqueda directa en el objeto local. Es instantánea y no puede fallar.
  return masterSpecialtiesList[slug] || null;
}
