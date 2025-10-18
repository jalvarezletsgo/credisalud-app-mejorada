'use client';

import { SpecialtyList } from '@/features/specialties/components/specialty-list';

/**
 * Página para iniciar el proceso de agendamiento de citas.
 * El primer paso es que el usuario elija una especialidad médica.
 */
export default function ScheduleAppointmentPage() {
  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Agendar Nueva Cita</h1>
        <p className="text-muted-foreground mt-2">Paso 1: Elige una especialidad</p>
      </div>

      {/* El componente SpecialtyList ahora se encarga de todo */}
      <SpecialtyList />
    </div>
  );
}
