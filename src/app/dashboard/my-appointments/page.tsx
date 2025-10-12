
'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CalendarPlus,
  CalendarClock,
  Stethoscope,
  CheckCircle,
  HeartPulse,
  Wallet,
  CreditCard,
  Ban,
  Undo2,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentStatus } from '@/types';
import { getSpecialtyBySlug } from '@/lib/doctors'; // Para obtener nombres amigables
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import React from 'react';

// --- NUEVO: Mapeo de Estados para una UI clara ---
const statusDetails: Record<
  string,
  { text: string; icon: React.JSX.Element; color: string }
> = {
  clinic_payment_pending: {
    text: 'Pago en Clínica Pendiente',
    icon: <Wallet className="h-5 w-5" />,
    color: 'text-amber-600',
  },
  paid: {
    text: 'Pagada',
    icon: <CreditCard className="h-5 w-5" />,
    color: 'text-blue-600',
  },
  confirmada: {
    text: 'Confirmada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-green-600',
  },
  cancelada: {
    text: 'Cancelada',
    icon: <Ban className="h-5 w-5" />,
    color: 'text-red-600',
  },
  completada: {
    text: 'Completada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  pending_refund: {
    text: 'Reembolso Pendiente',
    icon: <Undo2 className="h-5 w-5" />,
    color: 'text-purple-600',
  },
  refunded: {
    text: 'Reembolsada',
    icon: <RotateCcw className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  programada: {
    text: 'Programada',
    icon: <CalendarClock className="h-5 w-5" />,
    color: 'text-blue-600',
  },
  confirmed: {
    text: 'Confirmada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-green-600',
  },
  cancelled: {
    text: 'Cancelada',
    icon: <Ban className="h-5 w-5" />,
    color: 'text-red-600',
  },
  completed: {
    text: 'Completada',
    icon: <CheckCircle className="h-5 w-5" />,
    color: 'text-gray-500',
  },
  unknown: {
    text: 'Estado Desconocido',
    icon: <AlertCircle className="h-5 w-5" />,
    color: 'text-gray-600',
  }
};

// --- Tarjeta de Cita Reconstruida y Defensiva ---
function AppointmentCard({ appointment }: { appointment: Appointment }) {
  // --- INICIO DEFENSA ---
  if (!appointment.appointmentDate || !(appointment.appointmentDate instanceof Timestamp)) {
    console.warn(`Cita con ID ${appointment.id} omitida por fecha inválida (no es Timestamp).`);
    return null;
  }
  const appointmentDate = appointment.appointmentDate.toDate();
  if (!isValid(appointmentDate)) {
      console.warn(`Cita con ID ${appointment.id} omitida por fecha inválida (conversión fallida).`);
      return null;
  }
  // --- FIN DEFENSA ---

  const statusKey = appointment.status as AppointmentStatus;
  const currentStatus = statusDetails[statusKey] || { ...statusDetails.unknown, text: statusKey };
  const statusClasses = cn('font-semibold flex items-center gap-2 pt-2', currentStatus.color);

  // Traduce el 'slug' de la especialidad al nombre completo
  const specialtyName =
    getSpecialtyBySlug(appointment.specialty as any) || appointment.specialty;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{specialtyName}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {format(appointmentDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <CalendarClock className="h-5 w-5 text-primary" />
          <span className="font-semibold">{format(appointmentDate, 'h:mm a', { locale: es })}</span>
        </div>
        <div className="flex items-center gap-4">
          <Stethoscope className="h-5 w-5 text-primary" />
          <span className="font-semibold">{appointment.doctorName}</span>
        </div>
        <div className={statusClasses}>
          {currentStatus.icon}
          <span className="font-semibold capitalize">{currentStatus.text}</span>
        </div>
      </CardContent>
    </Card>
  );
}

// --- Página Principal con Consulta Corregida ---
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
      where('patientUid', '==', user.uid),
      orderBy('appointmentDate', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const userAppointments = querySnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Appointment)
        );
        setAppointments(userAppointments);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching appointments: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  if (!user) return null;

  return (
    <div>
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
          {appointments.map((app) => (
            <AppointmentCard key={app.id} appointment={app} />
          ))}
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
  );
}
