'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { HeartPulse, LogOut, User as UserIcon, Stethoscope, Tooth, Brain, Bone } from 'lucide-react';
import Link from 'next/link';

export default function ScheduleAppointmentPage() {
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

  const specialties = [
    { name: 'Medicina General', icon: <Stethoscope className="h-8 w-8" /> },
    { name: 'Odontología', icon: <Tooth className="h-8 w-8" /> },
    { name: 'Psicología', icon: <Brain className="h-8 w-8" /> },
    { name: 'Traumatología', icon: <Bone className="h-8 w-8" /> },
  ];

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
            <div className="mb-6">
                <Button variant="outline" onClick={() => router.push('/dashboard')}>
                    &larr; Volver al Dashboard
                </Button>
            </div>
            <Card>
                <CardHeader>
                <CardTitle>Agendar Nueva Cita</CardTitle>
                <CardDescription>
                    Selecciona una especialidad para ver los doctores disponibles.
                </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {specialties.map((specialty) => (
                        <Card key={specialty.name} className="flex flex-col items-center justify-center p-6 hover:bg-accent hover:cursor-pointer transition-colors">
                            <div className="mb-4 text-primary">{specialty.icon}</div>
                            <p className="font-semibold text-center">{specialty.name}</p>
                        </Card>
                    ))}
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
