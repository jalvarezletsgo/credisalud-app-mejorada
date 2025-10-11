// Datos de prueba para doctores

export type Doctor = {
  id: number;
  name: string;
  specialty: SpecialtySlug;
  imageUrl: string;
};

export type SpecialtySlug = 'cardiologia' | 'medicina-general' | 'odontologia' | 'neurologia' | 'traumatologia';

const specialties: Record<SpecialtySlug, string> = {
    'cardiologia': 'Cardiología',
    'medicina-general': 'Medicina General',
    'odontologia': 'Odontología',
    'neurologia': 'Neurología',
    'traumatologia': 'Traumatología'
};

const doctors: Doctor[] = [
  // Cardiología
  { id: 1, name: 'Dr. Alejandro Corazón', specialty: 'cardiologia', imageUrl: 'https://picsum.photos/seed/doc1/200/200' },
  { id: 2, name: 'Dra. Isabel Pulso', specialty: 'cardiologia', imageUrl: 'https://picsum.photos/seed/doc2/200/200' },

  // Medicina General
  { id: 3, name: 'Dr. Roberto Bienestar', specialty: 'medicina-general', imageUrl: 'https://picsum.photos/seed/doc3/200/200' },
  { id: 4, name: 'Dra. Ana Salud', specialty: 'medicina-general', imageUrl: 'https://picsum.photos/seed/doc4/200/200' },
  { id: 5, name: 'Dr. Carlos Cura', specialty: 'medicina-general', imageUrl: 'https://picsum.photos/seed/doc5/200/200' },
  
  // Odontología
  { id: 6, name: 'Dra. Sonia Sonrisa', specialty: 'odontologia', imageUrl: 'https://picsum.photos/seed/doc6/200/200' },
  { id: 7, name: 'Dr. Jaime Molar', specialty: 'odontologia', imageUrl: 'https://picsum.photos/seed/doc7/200/200' },
  
  // Neurología
  { id: 8, name: 'Dr. Nelson Cerebro', specialty: 'neurologia', imageUrl: 'https://picsum.photos/seed/doc8/200/200' },
  
  // Traumatología
  { id: 9, name: 'Dra. Victoria Hueso', specialty: 'traumatologia', imageUrl: 'https://picsum.photos/seed/doc9/200/200' },
  { id: 10, name: 'Dr. Fernando Fémur', specialty: 'traumatologia', imageUrl: 'https://picsum.photos/seed/doc10/200/200' },
];

export function getSpecialtyBySlug(slug: SpecialtySlug) {
    return specialties[slug] || null;
}

export function getDoctorsBySpecialty(slug: SpecialtySlug) {
  const specialtyName = specialties[slug];
  if (!specialtyName) {
      return { specialtyName: null, doctors: [] };
  }
  const filteredDoctors = doctors.filter(doc => doc.specialty === slug);
  return { specialtyName, doctors: filteredDoctors };
}

export function getDoctorById(id: number) {
    return doctors.find(doc => doc.id === id) || null;
}
