'use client';

import { useDashboard } from '../layout';

export default function VendorOverviewPage() {
  const { viewRole } = useDashboard();

  return (
    <div>
      <h1 className="text-3xl font-bold">Vista General de Vendor</h1>
      <p className="mt-4">Bienvenido al panel de control para proveedores.</p>
      <p className="mt-2 text-sm text-gray-500">Actualmente viendo como: <strong>{viewRole}</strong></p>
    </div>
  );
}
