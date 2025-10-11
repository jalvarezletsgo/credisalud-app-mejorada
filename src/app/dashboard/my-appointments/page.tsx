'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function MyAppointmentsPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-background border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
            <ChevronLeft className="h-5 w-5" />
            <span>Volver al Dashboard</span>
          </Link>
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <HeartPulse className="h-6 w-6 text-primary" />
            <span>CrediSalud</span>
          </Link>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Mis Citas</h1>
            <p className="text-muted-foreground">Aquí encontrarás el historial de tus citas.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Citas Programadas</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center text-center p-12">
              <p className="text-muted-foreground mb-4">Aún no tienes citas programadas.</p>
              <Button asChild>
                <Link href="/dashboard/schedule-appointment">
                  <CalendarPlus className="mr-2 h-4 w-4" /> Agendar mi primera cita
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
