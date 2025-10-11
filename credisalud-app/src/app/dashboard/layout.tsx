'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { HeartPulse } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
        <p className="ml-4 text-lg">Cargando tu espacio...</p>
      </div>
    );
  }

  if (!user) {
    return null; // O un componente de carga, para evitar un parpadeo mientras redirige
  }

  return (
    <div className="min-h-screen bg-secondary">
      {/* Aquí podríamos añadir una barra lateral o una cabecera para el dashboard */}
      <main className="p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
