
'use client'

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

export default function AdminAppointmentsPage() {
  const [data, setData] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
      setLoading(true);
      try {
        // Obtenemos todos los perfiles de una vez para optimizar lecturas
        const profilesMap = new Map<string, UserProfile>();
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        const appointmentsPromises = appointmentSnapshot.docs.map(async (doc) => {
          const appointmentData = doc.data() as Appointment;
          
          if (!appointmentData.appointmentDate || !(appointmentData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita con ID ${doc.id} omitida por fecha inválida.`);
            return null; // Omitir citas con fecha corrupta
          }

          let patientName = appointmentData.patientName || 'Paciente Desconocido';
          let patientEmail = appointmentData.patientEmail || 'N/A';

          // Si el nombre es genérico, intentamos buscar el real en el perfil
          if (patientName === 'Paciente Desconocido' || !patientName) {
            const profile = profilesMap.get(appointmentData.patientUid);
            if (profile) {
               patientName = `${profile.nombre || ''} ${profile.apellido || ''}`.trim() || 'Paciente Desconocido';
               patientEmail = profile.email || 'N/A';
            }
          }
          
          return {
            ...appointmentData,
            id: doc.id,
            patientName: patientName,
            patientEmail: patientEmail,
            patientId: appointmentData.patientUid,
          };
        });

        const appointments = (await Promise.all(appointmentsPromises))
            .filter((app): app is AppointmentWithPatient => app !== null);

        setData(appointments);
      } catch (error) {
          console.error("Error procesando las citas:", error);
          toast({
            variant: "destructive",
            title: "Error al cargar datos",
            description: "No se pudieron procesar las citas.",
          });
      } finally {
        setLoading(false);
      }
    }, (error) => {
        console.error("Error en la suscripción de Firestore:", error);
        toast({
            variant: "destructive",
            title: "Error de Conexión",
            description: "No se pudo conectar a la base de datos para obtener las citas.",
        });
        setLoading(false);
    });

    return () => unsubscribe();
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
