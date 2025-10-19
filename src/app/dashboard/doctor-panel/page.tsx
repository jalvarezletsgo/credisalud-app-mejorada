'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, Calendar, DollarSign, Clock, CheckCircle, Loader2 } from "lucide-react";
import { format, isToday, isFuture } from 'date-fns';
import { es } from 'date-fns/locale';
import Link from 'next/link';

// --- Tarjeta de Estadísticas ---
const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
    </CardContent>
  </Card>
);

// --- Tarjeta de Cita Individual ---
const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
    const appointmentDate = (appointment.appointmentDate as Timestamp).toDate();
    return (
        <div className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-4">
                <Avatar>
                    <AvatarFallback>{appointment.patientName?.charAt(0).toUpperCase() || 'P'}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold">{appointment.patientName}</p>
                    <p className="text-sm text-muted-foreground">{appointment.specialty}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-semibold flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" /> 
                    {format(appointmentDate, 'h:mm a', { locale: es })}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{appointment.status}</p>
            </div>
        </div>
    )
}


// --- Página Principal del Panel del Doctor ---
export default function DoctorPanelPage() {
  const { userProfile } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userProfile || userProfile.role !== 'doctor') {
        setLoading(false);
        return;
    };

    const q = query(
      collection(db, 'appointments'),
      where('doctorId', '==', userProfile.uid),
      where('appointmentDate', '>=', Timestamp.now()),
      orderBy('appointmentDate', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const upcomingAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(upcomingAppointments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching doctor's appointments: ", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile]);
  
  if (!userProfile) return <Loader2 className="h-8 w-8 animate-spin mx-auto mt-10" />;

  const todayAppointments = appointments.filter(app => isToday((app.appointmentDate as Timestamp).toDate()));
  const futureAppointments = appointments.filter(app => isFuture((app.appointmentDate as Timestamp).toDate()) && !isToday((app.appointmentDate as Timestamp).toDate()));

  // Lógica de cálculo para las estadísticas (simulada por ahora)
  const monthlyIncome = 5350.75;
  const patientsToday = todayAppointments.length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Bienvenido, Dr. {userProfile.apellido || userProfile.nombre}</h1>
        <p className="text-muted-foreground">Aquí tienes un resumen de tu actividad en CrediSalud.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard title="Pacientes para Hoy" value={patientsToday} icon={<User className="h-5 w-5 text-muted-foreground" />} />
        <StatCard title="Ingresos del Mes (Estimado)" value={`$${monthlyIncome.toLocaleString('es-VE')}`} icon={<DollarSign className="h-5 w-5 text-muted-foreground" />} />
        <StatCard title="Mi Reputación" value="4.9 ★" icon={<CheckCircle className="h-5 w-5 text-muted-foreground" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Citas de Hoy */}
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Citas para Hoy ({format(new Date(), 'd MMMM', { locale: es })})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
            ) : todayAppointments.length > 0 ? (
                todayAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)
            ) : (
                <p className="text-muted-foreground text-center py-4">No tienes pacientes agendados para hoy.</p>
            )}
          </CardContent>
        </Card>
        
        {/* Próximas Citas */}
         <Card className="flex-1">
          <CardHeader>
            <CardTitle>Próximas Citas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
             {loading ? (
                <Loader2 className="h-6 w-6 animate-spin mx-auto" />
            ) : futureAppointments.length > 0 ? (
                futureAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)
            ) : (
                <p className="text-muted-foreground text-center py-4">No hay más citas próximas.</p>
            )}
          </CardContent>
        </Card>
      </div>

       <div className="text-center pt-4">
            <Button asChild variant="outline">
                <Link href="/dashboard/admin/calendar">
                    <Calendar className="mr-2 h-4 w-4" />
                    Ver Calendario Completo
                </Link>
            </Button>
        </div>
    </div>
  );
}
