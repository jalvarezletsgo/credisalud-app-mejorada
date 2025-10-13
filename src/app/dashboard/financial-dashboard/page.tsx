'use client';

import { useDashboard } from '@/context/DashboardContext'; // Asumiendo que el layout provee este hook

export default function FinancialDashboardPage() {
  const { viewRole } = useDashboard(); // Obtener el rol actual de la vista

  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard Financiero</h1>
      <p className="mt-4">
        Bienvenido al centro de control financiero. Aquí se gestionarán los ingresos,
        comisiones, y cuentas por cobrar/pagar.
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Actualmente viendo como: <strong>{viewRole}</strong>
      </p>
      {/* Próximamente: KPIs, gráficos de ingresos, estado de liquidaciones, etc. */}
    </div>
  );
}
