'use client';

import { useDashboard } from '@/context/DashboardContext';

export default function DoctorSchedulePage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Agenda del Doctor</h1>
      <p className="mt-4">Bienvenido a la gestión de tu agenda y citas.</p>
      <p className="mt-2 text-sm text-gray-500">Actualmente viendo como: <strong>{viewRole}</strong></p>
    </div>
  );
}
