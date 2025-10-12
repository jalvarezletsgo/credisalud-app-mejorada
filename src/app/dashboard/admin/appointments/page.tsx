'use client'

import { useEffect, useState, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, DocumentData, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile, AppointmentWithPatient } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

// Convertimos la obtención de perfiles en una función que se pueda llamar una vez
async function getProfilesMap(): Promise<Map<string, UserProfile>> {
  const profilesCol = collection(db, 'profiles');
  const profilesSnapshot = await getDocs(profilesCol);
  const profilesMap = new Map<string, UserProfile>();
  profilesSnapshot.forEach(doc => {
    profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
  });
  return profilesMap;
}


export default function AdminAppointmentsPage() {
  const [data, setData] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
      setLoading(true);
      try {
        const profilesMap = await getProfilesMap();
        
        const appointments: AppointmentWithPatient[] = [];
        for (const doc of appointmentSnapshot.docs) {
          const appointmentData = doc.data() as Appointment;
          
          if (!appointmentData.appointmentDate || !(appointmentData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita con ID ${doc.id} omitida por fecha inválida.`);
            continue; // DEFENSA: Omitir citas con fecha corrupta
          }

          const patientProfile = profilesMap.get(appointmentData.patientUid);
          const patientName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : 'Paciente Desconocido';
          
          appointments.push({
            ...appointmentData,
            id: doc.id,
            patientName: patientName,
            patientEmail: patientProfile?.email || 'N/A',
            patientId: appointmentData.patientUid,
          });
        }

        setData(appointments);
      } catch (error) {
          console.error("Error procesando las citas:", error);
          toast({
            variant: "destructive",
            title: "Error al cargar datos",
            description: "No se pudieron combinar los perfiles y las citas.",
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
