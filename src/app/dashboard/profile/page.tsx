'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { HeartPulse, LogOut, User as UserIcon } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  const handleLogout = async () => {
    try {
      await logOut();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  return (
     <div className="min-h-screen bg-secondary">
       <header className="bg-background border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <HeartPulse className="h-6 w-6 text-primary" />
            <span>CrediSalud</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/profile">
              <Button variant="ghost" size="icon">
                <UserIcon className="h-5 w-5" />
                <span className="sr-only">Perfil</span>
              </Button>
            </Link>
            <Button onClick={handleLogout} variant="ghost" size="icon">
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Cerrar Sesión</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Mi Perfil</CardTitle>
              <CardDescription>
                Aquí puedes ver la información de tu cuenta y gestionar tu sesión.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Correo Electrónico
                </p>
                <p className="text-lg">{user.email}</p>
              </div>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium text-muted-foreground">
                  ID de Usuario
                </p>
                <p className="text-mono text-sm">{user.uid}</p>
              </div>
              <Button onClick={handleLogout} variant="destructive" className="w-full sm:w-auto">
                Cerrar Sesión
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
