'use client'

import { useEffect, useState } from 'react';
import { collection, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse } from 'lucide-react';

async function getAppointments(): Promise<AppointmentWithPatient[]> {
  const appointmentsCol = collection(db, 'appointments');
  const profilesCol = collection(db, 'profiles');

  const [appointmentSnapshot, profilesSnapshot] = await Promise.all([
    getDocs(query(appointmentsCol, orderBy('appointmentTimestamp', 'desc'))),
    getDocs(profilesCol)
  ]);
  
  const profilesMap = new Map<string, UserProfile>(profilesSnapshot.docs.map(doc => [doc.id, doc.data() as UserProfile]));

  const appointments = appointmentSnapshot.docs.map(doc => {
    const data = doc.data() as Appointment;
    const patientProfile = profilesMap.get(data.patientId);
    const patientName = patientProfile ? `${patientProfile.firstName} ${patientProfile.lastName}`.trim() : 'Desconocido';

    return {
      ...data,
      id: doc.id,
      patientName: patientName,
      patientEmail: patientProfile?.email || 'N/A',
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
    <div>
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
    </div>
  )
}
