'use client'

import { useEffect, useState } from 'react';
import { collection, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

async function getAppointments(): Promise<AppointmentWithPatient[]> {
  const appointmentsCol = collection(db, 'appointments');
  const profilesCol = collection(db, 'profiles');

  const [appointmentSnapshot, profilesSnapshot] = await Promise.all([
    getDocs(query(appointmentsCol, orderBy('appointmentTimestamp', 'desc'))),
    getDocs(profilesCol)
  ]);
  
  const profilesMap = new Map(profilesSnapshot.docs.map(doc => [doc.id, doc.data()]));

  const appointments = appointmentSnapshot.docs.map(doc => {
    const data = doc.data() as Appointment;
    const patientProfile = profilesMap.get(data.patientId);
    return {
      ...data,
      id: doc.id,
      patientEmail: patientProfile?.email || 'Desconocido',
    };
  });

  return appointments;
}


export default function AdminAppointmentsPage() {
  const [data, setData] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('appointmentTimestamp', 'desc'));
    
    // Usamos onSnapshot para escuchar cambios en tiempo real
    const unsubscribe = onSnapshot(q, async () => {
      setLoading(true);
      const appointments = await getAppointments();
      setData(appointments);
      setLoading(false);
    });

    return () => unsubscribe(); // Limpiamos la suscripción al desmontar el componente
  }, []);

  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-background border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
            <ChevronLeft className="h-5 w-5" />
            <span>Volver al Dashboard</span>
          </Link>
          <div className="flex items-center gap-2 font-bold">
            <HeartPulse className="h-6 w-6 text-primary" />
            <span>CrediSalud Admin</span>
          </div>
        </div>
      </header>
      <main className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-4">Gestión de Citas</h1>
        <p className="text-muted-foreground mb-8">
          Visualiza y administra todas las citas de la plataforma.
        </p>
        {loading ? (
           <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
              <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
              <p className="text-muted-foreground ml-4">Cargando citas...</p>
            </div>
        ) : (
          <DataTable columns={columns} data={data} />
        )}
      </main>
    </div>
  )
}
