// This will be a client component to access the auth context
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-background">
      <div className="text-center">
        <h1 className="text-5xl font-extrabold tracking-tight text-primary sm:text-[5rem]">
          Credi<span className="text-blue-500">Salud</span> 2.0
        </h1>
        <p className="mt-4 text-xl text-muted-foreground">
          La plataforma inteligente para tu bienestar.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          {loading ? (
            <p>Cargando...</p>
          ) : user ? (
            <>
              <p className="text-lg">Bienvenido, {user.email}</p>
              <Button asChild>
                <Link href="/dashboard/profile">Ir al Dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild>
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/signup">Registrarse</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
