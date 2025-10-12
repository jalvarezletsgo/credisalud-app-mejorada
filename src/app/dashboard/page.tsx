'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, CalendarDays, ShieldCheck, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function UpcomingAppointmentCard({ appointment }: { appointment: Appointment }) {
  // CORRECCIÓN: Usar 'appointmentDate'
  const appointmentDate = (appointment.appointmentDate as Timestamp).toDate();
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
  const { user, userProfile, isAdmin } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(true);

  useEffect(() => {
    async function fetchAppointments() {
      if (!user) {
        setLoadingAppointments(false);
        return;
      };

      try {
        // CORRECCIÓN: Usar 'appointmentDate' en where y orderBy
        const q = query(
          collection(db, 'appointments'), 
          where('patientId', '==', user.uid),
          where('appointmentDate', '>=', Timestamp.now()),
          orderBy('appointmentDate', 'asc'),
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

  if (!user || !userProfile) return null;

  const userName = userProfile.nombre || user.email?.split('@')[0] || 'Usuario';
  const crediPulse = userProfile.crediPulse ?? 0;
  
  let crediPulseLevel = 'Nuevo Amigo ⚪️';
  if (crediPulse >= 1000) {
    crediPulseLevel = 'Socio VIP 🟣';
  } else if (crediPulse >= 500) {
    crediPulseLevel = 'Embajador Saludable 🔵';
  } else if (crediPulse >= 200) {
    crediPulseLevel = 'Miembro Confiable 🟢';
  }


  return (
    <div className="space-y-8">
        <div>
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
  );
}
