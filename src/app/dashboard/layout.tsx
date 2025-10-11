'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import { HeartPulse } from 'lucide-react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (pathname.startsWith('/dashboard/admin') && !isAdmin) {
        // Si el usuario no es admin e intenta acceder a una ruta de admin,
        // lo redirigimos al dashboard principal.
        router.push('/dashboard');
      }
    }
  }, [user, loading, isAdmin, router, pathname]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }
  
  // Si es una ruta de admin pero el usuario aún no ha sido verificado como admin, mostramos el loader.
  if (pathname.startsWith('/dashboard/admin') && !isAdmin) {
     return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
        <p className="ml-4">Verificando acceso...</p>
      </div>
    );
  }

  return <>{children}</>;
}
