
// --- Tipos de Datos ---

export type SpecialtySlug =
  | 'cirugia-plastica'
  | 'tratamientos-esteticos'
  | 'odontologia'
  | 'oftalmologia'
  | 'quirofanos'
  | 'urologia'
  | 'traumatologia'
  | 'ginecologia'
  | 'cardiologia'
  | 'pediatria'
  | 'farmacia'
  | 'laboratorio'
  | 'prueba-de-esfuerzo';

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
 * Obtiene una lista de todas las especialidades médicas disponibles desde la "base de datos".
 * @returns Una promesa que resuelve a un array de objetos Specialty.
 */
export async function getAllSpecialties(): Promise<Specialty[]> {
  await fakeNetworkDelay();
  
  // Aquí es donde iría tu llamada real a Firestore:
  // const snapshot = await getDocs(collection(db, "specialties"));
  // const data = snapshot.docs.map(doc => ({ slug: doc.id, ...doc.data() }));
  // return data;

  // Simulamos la transformación de los datos
  return (Object.keys(specialtiesFromDB) as SpecialtySlug[]).map(slug => ({
    slug,
    name: specialtiesFromDB[slug],
  }));
}

/**
 * Obtiene el nombre de una especialidad a partir de su slug desde la "base de datos".
 * @param slug El slug de la especialidad.
 * @returns Una promesa que resuelve al nombre de la especialidad o `null` si no se encuentra.
 */
export async function getSpecialtyBySlug(slug: SpecialtySlug): Promise<string | null> {
  await fakeNetworkDelay();

  // Aquí iría tu llamada a Firestore:
  // const docRef = doc(db, "specialties", slug);
  // const docSnap = await getDoc(docRef);
  // return docSnap.exists() ? docSnap.data().name : null;

  // Simulamos la búsqueda
  return specialtiesFromDB[slug] || null;
}
