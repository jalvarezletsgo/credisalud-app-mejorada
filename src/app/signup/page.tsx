'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { SignUpForm } from '@/features/auth/components/signup-form'; // Importamos nuestro nuevo componente

export default function SignUpPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Si el usuario ya está logueado, lo redirigimos fuera de la página de registro.
  useEffect(() => {
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <SignUpForm />
    </div>
  );
}
