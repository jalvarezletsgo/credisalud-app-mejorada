
'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers';

// La página de Login vuelve a ser responsable de redirigir al usuario DESPUÉS de un inicio de sesión exitoso.

export default function LoginPage() {
  const { user, loading, signInWithGoogle, sendMagicLink } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    // Si la carga ha terminado y hay un usuario...
    if (!loading && user) {
      // Redirigir basado en el rol.
      if (user.role === 'admin') {
        router.replace('/dashboard/admin'); // CORREGIDO: Apuntar a la ruta correcta
      } else {
        router.replace('/dashboard/client'); // Redirigir al dashboard del cliente
      }
    }
  }, [user, loading, router]);

  // Si el usuario ya está logueado y se está redirigiendo, muestra un loader.
  if (loading || user) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <p className="text-lg font-semibold">CrediSalud</p>
          <p className="text-gray-500">Iniciando sesión...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, se muestra el formulario de login.
  const handleMagicLinkSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = event.currentTarget.email.value;
    try {
      await sendMagicLink(email);
      // Guardar el email para el próximo paso
      window.localStorage.setItem('emailForSignIn', email);
      alert(`Se ha enviado un enlace de inicio de sesión a ${email}`);
    } catch (error) {
      console.error("Error enviando el magic link: ", error);
      alert("No se pudo enviar el enlace. Inténtalo de nuevo.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Bienvenido a CrediSalud</h1>
          <p className="mt-2 text-gray-600">Tu plataforma de bienestar financiero.</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={signInWithGoogle}
            className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            Continuar con Google
          </button>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">O continúa con tu email</span>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleMagicLinkSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Correo Electrónico</label>
            <div className="mt-1">
              <input id="email" name="email" type="email" autoComplete="email" required className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>

          <div>
            <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Enviar enlace de acceso</button>
          </div>
        </form>
      </div>
    </div>
  );
}
