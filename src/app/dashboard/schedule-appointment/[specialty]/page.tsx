'use client';

import { useParams } from 'next/navigation';
import { DoctorList } from '@/features/doctors/components/doctor-list';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

/**
 * Página para seleccionar un doctor de una especialidad específica.
 * Obtiene el slug de la especialidad de los parámetros de la URL
 * y se lo pasa al componente DoctorList.
 */
export default function SelectDoctorPage() {
  const params = useParams();
  // Aseguramos que el parámetro es un SpecialtySlug válido
  const specialtySlug = params.specialty as SpecialtySlug;

  return (
    <DoctorList specialtySlug={specialtySlug} />
  );
}
