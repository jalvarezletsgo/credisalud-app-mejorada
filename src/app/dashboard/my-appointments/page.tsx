
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, CalendarPlus, ChevronLeft, CalendarClock, Stethoscope, UserMd, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const appointmentDate = (appointment.appointmentTimestamp as Timestamp).toDate();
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
         <div className="flex items-center gap-4 pt-2">
          <CheckCircle className="h-5 w-5 text-green-500" />
          <span className="font-semibold capitalize text-green-600">{appointment.status}</span>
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
    async function fetchAppointments() {
      if (!user) {
        setLoading(false);
        return;
      };

      try {
        const q = query(
          collection(db, 'appointments'), 
          where('patientId', '==', user.uid),
          orderBy('appointmentTimestamp', 'asc')
        );
        const querySnapshot = await getDocs(q);
        const userAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
        setAppointments(userAppointments);
      } catch (error) {
        console.error("Error fetching appointments: ", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();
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
          )}
        </div>
      </main>
    </div>
  );
}
