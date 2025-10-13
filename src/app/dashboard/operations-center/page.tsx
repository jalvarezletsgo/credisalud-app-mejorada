'use client';

import { useDashboard } from '@/context/DashboardContext';

export default function OperationsCenterPage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Centro de Operaciones</h1>
      <p className="mt-4">
        Este es el núcleo para la gestión diaria de la plataforma, incluyendo la
        revisión de nuevas citas, la asignación de tareas y la supervisión general.
      </p>
       <p className="mt-2 text-sm text-gray-500">
        Actualmente viendo como: <strong>{viewRole}</strong>
      </p>
      {/* Próximamente: Panel de citas pendientes de confirmación, alertas, etc. */}
    </div>
  );
}
