'use client'

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers';

export default function FinishLoginPage() {
  const { completeMagicLinkSignIn } = useFirebase();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Esta página solo se ejecuta en el lado del cliente, por lo que `window` está disponible.
    const link = window.location.href;

    const completeSignIn = async () => {
      try {
        await completeMagicLinkSignIn(link);
        // Si el inicio de sesión es exitoso, el observador de estado de auth
        // en el provider se encargará de actualizar el estado del usuario.
        // Redirigimos al dashboard.
        router.push('/dashboard');
      } catch (err) {
        console.error(err);
        setError("El enlace de inicio de sesión no es válido o ha expirado. Por favor, solicita uno nuevo.");
      }
    };

    completeSignIn();

  }, [completeMagicLinkSignIn, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center p-8">
        {error ? (
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h1 className="text-xl font-bold text-red-600">Error al Iniciar Sesión</h1>
                <p className="text-gray-600">{error}</p>
                <button onClick={() => router.push('/login')} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    Volver a intentarlo
                </button>
            </div>
        ) : (
          <p className="text-lg font-semibold">Iniciando sesión, por favor espera...</p>
        )}
      </div>
    </div>
  );
}
