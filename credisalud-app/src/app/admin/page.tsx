'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers';

// La página de Admin vuelve a ser responsable de su propia seguridad.

export default function AdminDashboard() {
  const { user, loading, signOut } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    // Si la carga de autenticación ha terminado...
    if (!loading) {
      // Si no hay usuario o el usuario NO es un admin...
      if (!user || user.role !== 'admin') {
        // ...expulsarlo a la página de login.
        router.replace('/login');
      }
    }
  }, [user, loading, router]);

  // Mientras se verifica el rol, se muestra una pantalla de carga.
  // Esto previene que un usuario no autorizado vea el panel por un instante.
  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <p className="text-lg font-semibold">CrediSalud</p>
          <p className="text-gray-500">Verificando credenciales de administrador...</p>
        </div>
      </div>
    );
  }

  // Si la verificación es exitosa, se muestra el panel.
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Panel de Administrador</h1>
        <button 
          onClick={signOut} 
          className="bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition"
        >
          Cerrar Sesión
        </button>
      </header>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Bienvenido, {user.displayName || user.email}!</h2>
        <p className="text-gray-600">
          Este es el centro de control para CrediSalud. Desde aquí puedes gestionar citas,
          usuarios, servicios y ver reportes detallados del ecosistema.
        </p>
        <p className="mt-4 text-green-600 font-semibold">
          Acceso de Administrador Concedido.
        </p>
      </div>
    </div>
  );
}
