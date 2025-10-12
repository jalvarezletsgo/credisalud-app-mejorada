// Datos de doctores y especialidades alineados con la base de datos de producción

export type Doctor = {
  id: string; 
  name: string;
  specialty: SpecialtySlug;
  city: string; 
  consultationPrice: number; 
  imageUrl: string; 
  clinicName: string;
  address: string;
  rating: number;
  reviews: number;
  credentials: string[];
};

export type SpecialtySlug =
  | 'cirugia-plastica'
  | 'ginecologia-y-obstetricia'
  | 'dermatologia'
  | 'medicina-interna'
  | 'pediatria'
  | 'otorrinolaringologia'
  | 'odontologia'
  | 'urologia'
  | 'traumatologia';

const specialties: Record<SpecialtySlug, string> = {
  'cirugia-plastica': 'Cirugía Plástica',
  'ginecologia-y-obstetricia': 'Ginecología y Obstetricia',
  'dermatologia': 'Dermatología',
  'medicina-interna': 'Medicina Interna',
  'pediatria': 'Pediatría',
  'otorrinolaringologia': 'Otorrinolaringología',
  'odontologia': 'Odontología',
  'urologia': 'Urología',
  'traumatologia': 'Traumatología',
};

// --- INICIO: RUTA DE IMAGEN DEL DR. WARNER ACTUALIZADA ---
const doctors: Doctor[] = [
  {
    id: 'doc_wm_cp_ccs',
    name: 'Dr. Warner Martinez',
    specialty: 'cirugia-plastica',
    city: 'Distrito Capital (Caracas)',
    consultationPrice: 50,
    imageUrl: '/img/doctors/warner-martinez.jpg', // ACTUALIZADO A RUTA LOCAL
    clinicName: "WM Plastic",
    address: "Hospital Clínica Caracas, Piso 9, Consultorio 9-12",
    rating: 4.9,
    reviews: 128,
    credentials: [
        "Miembro de la Sociedad Venezolana de Cirugía Plástica (SVCPRE)",
        "Especialista en Cirugía Reconstructiva y Estética, UCV",
        "Más de 15 años de experiencia en procedimientos faciales y corporales"
    ]
  },
  // ... (resto de los doctores)
  {
    id: 'doc_ac_cp_val',
    name: 'Dr. Antonio Contreras',
    specialty: 'cirugia-plastica',
    city: 'Carabobo (Valencia)',
    consultationPrice: 55,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fantonio-contreras.png?alt=media',
    clinicName: "Clínica Estética Valencia",
    address: "Av. Bolívar Norte, Centro Profesional, Piso 5",
    rating: 4.8,
    reviews: 95,
    credentials: [
        "Miembro de la Sociedad de Cirugía Plástica de Carabobo",
        "Especialista en Lipoescultura y Aumento Mamario"
    ]
  },
  {
    id: 'doc_ls_cp_mbo',
    name: 'Dr. Luis Soto',
    specialty: 'cirugia-plastica',
    city: 'Zulia (Maracaibo)',
    consultationPrice: 45,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fluis-soto.png?alt=media',
    clinicName: "Clínica de la Costa",
    address: "Av. 5 de Julio, Edificio Médico, Consultorio 301",
    rating: 4.9,
    reviews: 110,
    credentials: [
        "Miembro de la Sociedad de Cirugía Plástica del Zulia",
        "Especialista en Rinoplastia y Cirugía Mamaria",
        "Profesor Agregado de la Universidad del Zulia (LUZ)"
    ]
  },
  {
    id: 'doc_am_od_ccs',
    name: 'Dra. Ana Mendoza',
    specialty: 'odontologia',
    city: 'Distrito Capital (Caracas)',
    consultationPrice: 40,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fdefault.png?alt=media',
    clinicName: "Sonrisa Perfecta CCS",
    address: "Centro Comercial Sambil, Nivel Feria, Local 123",
    rating: 4.9,
    reviews: 250,
    credentials: ["Odontólogo General, UCV", "Especialista en Estética Dental"]
  },
  {
    id: 'doc_jp_od_mbo',
    name: 'Dr. Javier Pérez',
    specialty: 'odontologia',
    city: 'Zulia (Maracaibo)',
    consultationPrice: 35,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fdefault.png?alt=media',
    clinicName: "Dental Zulia",
    address: "Av. La Limpia, Centro Médico Paraíso, Piso 2",
    rating: 4.8,
    reviews: 180,
    credentials: ["Odontólogo, LUZ", "Especialista en Ortodoncia"]
  },
    {
    id: 'doc_cr_ur_ccs',
    name: 'Dr. Carlos Ríos',
    specialty: 'urologia',
    city: 'Distrito Capital (Caracas)',
    consultationPrice: 65,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fdefault.png?alt=media',
    clinicName: "Urología de Vanguardia",
    address: "Clínica Metropolitana, Consultorio 505",
    rating: 4.9,
    reviews: 150,
    credentials: ["Urólogo, UCV", "Especialista en Cirugía Robótica"]
  },
  {
    id: 'doc_fg_ur_mbo',
    name: 'Dr. Fernando Gómez',
    specialty: 'urologia',
    city: 'Zulia (Maracaibo)',
    consultationPrice: 60,
    imageUrl: 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.appspot.com/o/doctor-photos%2Fdefault.png?alt=media',
    clinicName: "Centro Urológico del Zulia",
    address: "Hospital Coromoto, Anexo de Consultorios, Nivel 1",
    rating: 4.8,
    reviews: 120,
    credentials: ["Urólogo, LUZ", "Especialista en Urología Oncológica"]
  }
];
// --- FIN: RUTA DE IMAGEN DEL DR. WARNER ACTUALIZADA ---

export function getAllSpecialties() {
  return (Object.keys(specialties) as SpecialtySlug[]).map(slug => ({
    slug,
    name: specialties[slug],
  }));
}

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

export function getDoctorById(id: string) {
  return doctors.find(doc => doc.id === id) || null;
}
