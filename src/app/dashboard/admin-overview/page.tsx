'use client';

import { useDashboard } from '@/context/DashboardContext'; // Importar el hook del contexto

export default function AdminOverviewPage() {
  const { viewRole } = useDashboard(); // Usar el hook para acceder al rol

  return (
    <div>
      <h1 className="text-3xl font-bold">Vista General de Administrador</h1>
      <p className="mt-4">Bienvenido al panel de control de administración.</p>
      <p className="mt-2 text-sm text-gray-500">Actualmente viendo como: <strong>{viewRole}</strong></p>
    </div>
  );
}
