'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, CalendarDays, LogOut, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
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

  const userName = user.email ? user.email.split('@')[0] : 'Usuario';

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
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">¡Hola, {userName}!</h1>
            <p className="text-muted-foreground">Bienvenido a tu centro de salud personal.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Mi Credi-Pulso</CardTitle>
                <HeartPulse className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">250 pts</div>
                <p className="text-xs text-muted-foreground">Nivel: Miembro Confiable 🟢</p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
                <CardDescription>Gestiona tu salud con un solo clic.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row gap-4">
                <Link href="/dashboard/schedule-appointment" className="w-full sm:w-auto">
                  <Button className="w-full">
                    <CalendarPlus className="mr-2 h-4 w-4" /> Agendar Nueva Cita
                  </Button>
                </Link>
                <Link href="/dashboard/my-appointments" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full">
                    <CalendarDays className="mr-2 h-4 w-4" /> Ver Mis Citas
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Próximas Citas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Aún no tienes citas programadas.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
