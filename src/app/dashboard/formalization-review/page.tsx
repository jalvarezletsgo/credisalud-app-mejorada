'use client';

import { useDashboard } from '@/context/DashboardContext';

export default function FormalizationReviewPage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Revisión de Formalización</h1>
      <p className="mt-4">
        Aquí se gestionarán las propuestas aprobadas que están listas para ser formalizadas.
        Se verificará la documentación y se procesará el pago de gastos administrativos.
      </p>
       <p className="mt-2 text-sm text-gray-500">
        Actualmente viendo como: <strong>{viewRole}</strong>
      </p>
      {/* Próximamente: Lista de propuestas para formalizar, subida de documentos, etc. */}
    </div>
  );
}
