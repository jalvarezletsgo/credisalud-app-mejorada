'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, CalendarDays, LogOut, User as UserIcon, CalendarClock, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function UpcomingAppointmentCard({ appointment }: { appointment: Appointment }) {
  const appointmentDate = (appointment.appointmentTimestamp as Timestamp).toDate();
  return (
     <div className="flex items-center p-4 rounded-lg border bg-card">
      <div className="flex-shrink-0 bg-primary/10 text-primary p-3 rounded-lg">
        <CalendarClock className="h-6 w-6" />
      </div>
      <div className="ml-4 flex-grow">
        <p className="font-bold">{appointment.specialty}</p>
        <p className="text-sm text-muted-foreground">
          {format(appointmentDate, "EEEE, d 'de' MMMM 'a las' h:mm a", { locale: es })}
        </p>
         <p className="text-sm text-muted-foreground">con {appointment.doctorName}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, userProfile, logOut, isAdmin } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      if (!user) {
        setLoadingAppointments(false);
        return;
      };

      try {
        const q = query(
          collection(db, 'appointments'), 
          where('patientId', '==', user.uid),
          where('appointmentTimestamp', '>=', Timestamp.now()),
          orderBy('appointmentTimestamp', 'asc'),
          limit(3) // Traemos solo las 3 más próximas
        );
        const querySnapshot = await getDocs(q);
        const userAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
        setAppointments(userAppointments);
      } catch (error) {
        console.error("Error fetching appointments: ", error);
      } finally {
        setLoadingAppointments(false);
      }
    }

    if (!isAdmin) {
      fetchAppointments();
    } else {
      setLoadingAppointments(false);
    }
  }, [user, isAdmin]);

  const handleLogout = async () => {
    try {
      await logOut();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };
  
  if (!user) return null;

  const userName = user.email ? user.email.split('@')[0] : 'Usuario';
  const crediPulse = userProfile?.crediPulse ?? 0;
  const crediPulseLevel = crediPulse < 200 ? 'Nuevo Amigo ⚪️' : 'Miembro Confiable 🟢';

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
            <p className="text-muted-foreground">
              {isAdmin ? 'Bienvenido al panel de administración.' : 'Bienvenido a tu centro de salud personal.'}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Mi Credi-Pulso</CardTitle>
                <HeartPulse className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{crediPulse} pts</div>
                <p className="text-xs text-muted-foreground">Nivel: {crediPulseLevel}</p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
                <CardDescription>
                  {isAdmin ? 'Gestiona la plataforma.' : 'Gestiona tu salud con un solo clic.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row gap-4">
                 {isAdmin ? (
                    <Button asChild className="w-full">
                      <Link href="/dashboard/admin/appointments">
                          <ShieldCheck className="mr-2 h-4 w-4" /> Gestionar Citas
                      </Link>
                    </Button>
                 ) : (
                    <>
                      <Button asChild className="w-full">
                          <Link href="/dashboard/schedule-appointment">
                              <CalendarPlus className="mr-2 h-4 w-4" /> Agendar Nueva Cita
                          </Link>
                      </Button>
                      <Button asChild variant="outline" className="w-full">
                          <Link href="/dashboard/my-appointments">
                              <CalendarDays className="mr-2 h-4 w-4" /> Ver Mis Citas
                          </Link>
                      </Button>
                    </>
                 )}
              </CardContent>
            </Card>
          </div>

          {!isAdmin && (
            <div className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Próximas Citas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loadingAppointments ? (
                    <div className="flex items-center justify-center p-6">
                      <HeartPulse className="h-6 w-6 animate-pulse text-primary" />
                      <p className="text-muted-foreground ml-3">Buscando tus próximas citas...</p>
                    </div>
                  ) : appointments.length > 0 ? (
                    appointments.map(app => <UpcomingAppointmentCard key={app.id} appointment={app} />)
                  ) : (
                    <p className="text-muted-foreground text-center p-4">No tienes citas programadas próximamente.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
