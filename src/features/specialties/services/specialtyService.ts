
'use client';

import { db } from '@/lib/firebase/config';
import { collection, getDocs, doc, writeBatch } from 'firebase/firestore';

// --- Tipos de Datos ---

// El slug ahora puede ser cualquier string, ya que viene de la DB.
export type SpecialtySlug = string;

export interface Specialty {
  slug: SpecialtySlug;
  name: string;
  imageUrl?: string; // NUEVO: Campo opcional para la URL de la imagen
}

// --- FUENTE ÚNICA DE VERDAD ---
// Esta es nuestra lista maestra. El sistema se asegurará de que Firestore refleje esto.
const masterSpecialtiesList: Omit<Specialty, 'slug'>[] = [
  { name: 'Cirugía Plástica' },
  { name: 'Farmacia' },
  { name: 'Odontología' },
  { name: 'Oftalmología' },
  { 
    name: 'Otorrinolaringología',
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/Captura.PNGOTORI.PNG?alt=media&token=aa97901d-3240-4bc2-bcc2-f3cf90e8e37b'
  },
  { name: 'Quirófanos' },
  { name: 'Urología' },
  { name: 'Traumatología' },
  { name: 'Ginecología' },
  { name: 'Cardiología' },
  { name: 'Pediatría' },
  { name: 'Tratamientos Estéticos' },
  { name: 'Laboratorio' },
  { name: 'Prueba de Esfuerzo' },
  { 
    name: 'Medicina General', 
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/Captura.PNGmg.PNG?alt=media&token=4102b292-0374-4f4f-b16f-1594d99db225' 
  },
  { 
    name: 'Neurología',
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/Captura.PNGNEURO.PNG?alt=media&token=c1c2338f-aa7a-4d2b-a7d3-bfbf1a1a612a'
  },
];

const generateSlug = (name: string): string => {
    return name.toLowerCase()
        .replace(/á/g, 'a').replace(/é/g, 'e').replace(/í/g, 'i').replace(/ó/g, 'o').replace(/ú/g, 'u')
        .replace(/ñ/g, 'n')
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '');
};


/**
 * Obtiene una lista de todas las especialidades médicas disponibles desde la "base de datos".
 * Si la colección en Firestore está incompleta, la puebla con los datos de `masterSpecialtiesList`.
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  try {
    const specialtiesCollection = collection(db, "specialties");
    const snapshot = await getDocs(specialtiesCollection);

    const existingSlugs = new Set(snapshot.docs.map(doc => doc.id));
    
    // Convertir lista maestra a un formato con slugs para comparación
    const masterWithSlugs = masterSpecialtiesList.map(s => ({ ...s, slug: generateSlug(s.name) }));

    const missingSpecialties = masterWithSlugs.filter(s => !existingSlugs.has(s.slug));

    // Si faltan especialidades, las creamos en un batch.
    if (missingSpecialties.length > 0) {
      console.warn(`Detectadas ${missingSpecialties.length} especialidades faltantes. Poblando Firestore...`);
      const batch = writeBatch(db);
      missingSpecialties.forEach(specialty => {
        const specialtyRef = doc(db, "specialties", specialty.slug);
        batch.set(specialtyRef, { name: specialty.name, imageUrl: specialty.imageUrl || null });
      });
      await batch.commit();
      console.log("¡Especialidades pobladas con éxito!");
    }
    
    // Leemos la lista completa y actualizada desde la fuente maestra.
    return masterWithSlugs
        .map(s => ({ slug: s.slug, name: s.name, imageUrl: s.imageUrl }))
        .sort((a, b) => a.name.localeCompare(b.name)); // Devolver ordenado alfabéticamente

  } catch (error) {
    console.error("Error crítico al obtener/poblar las especialidades de Firestore:", error);
    // Como fallback, usamos la lista maestra para no romper la UI.
    return masterSpecialtiesList
        .map(s => ({ slug: generateSlug(s.name), name: s.name, imageUrl: s.imageUrl }))
        .sort((a, b) => a.name.localeCompare(b.name));
  }
}

/**
 * Obtiene el nombre de una especialidad a partir de su slug.
 * Esta función es ahora SÍNCRONA y busca en la lista maestra local.
 * @param slug El slug de la especialidad.
 * @returns El nombre de la especialidad o `null` si no se encuentra.
 */
export function getSpecialtyBySlug(slug: SpecialtySlug): string | null {
  const specialty = masterSpecialtiesList.find(s => generateSlug(s.name) === slug);
  return specialty ? specialty.name : null;
}
