
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, ChevronLeft, CalendarClock, Stethoscope, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';


function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const appointmentDate = (appointment.appointmentTimestamp as Timestamp).toDate();
  
  const status = appointment.status;
  const statusClasses = cn('capitalize font-semibold flex items-center gap-2 pt-2', {
    'text-blue-600': status === 'programada',
    'text-green-600': status === 'confirmada',
    'text-red-600': status === 'cancelada',
    'text-gray-600': status === 'completada',
  });

  let Icon = CalendarClock;
  if (status === 'confirmada') Icon = CheckCircle;
  if (status === 'cancelada') Icon = XCircle;


  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{appointment.specialty}</CardTitle>
        <p className="text-sm text-muted-foreground">{format(appointmentDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <CalendarClock className="h-5 w-5 text-primary" />
          <span className="font-semibold">{format(appointmentDate, "h:mm a", { locale: es })}</span>
        </div>
        <div className="flex items-center gap-4">
          <Stethoscope className="h-5 w-5 text-primary" />
          <span className="font-semibold">{appointment.doctorName}</span>
        </div>
         <div className={statusClasses}>
          <Icon className="h-5 w-5" />
          <span className="font-semibold capitalize">{appointment.status}</span>
        </div>
      </CardContent>
    </Card>
  );
}


export default function MyAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'appointments'), 
      where('patientId', '==', user.uid),
      orderBy('appointmentTimestamp', 'desc') // Ordenamos descendente para ver las más nuevas primero
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const userAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(userAppointments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching appointments: ", error);
      setLoading(false);
    });

    return () => unsubscribe(); // Limpiamos la suscripción al desmontar
  }, [user]);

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

          {loading ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center text-center p-12">
                <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                <p className="text-muted-foreground mt-4">Cargando tus citas...</p>
              </CardContent>
            </Card>
          ) : appointments.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {appointments.map(app => <AppointmentCard key={app.id} appointment={app} />)}
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No tienes citas programadas</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center text-center p-12">
                <p className="text-muted-foreground mb-4">Parece que aún no has agendado ninguna cita.</p>
                <Button asChild>
                  <Link href="/dashboard/schedule-appointment">
                    <CalendarPlus className="mr-2 h-4 w-4" /> Agendar mi primera cita
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
