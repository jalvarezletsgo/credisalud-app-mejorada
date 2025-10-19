'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile } from '@/types';
import { getColumns } from '@/app/dashboard/admin/appointments/columns'; // Cambiado a una función
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AppointmentDetailPanel } from '@/app/dashboard/admin/calendar/page'; // Reutilizamos el panel

export default function OperationsCenterPage() {
  const [data, setData] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<{ resource: AppointmentWithPatient } | null>(null); // Estado para el panel
  const { toast } = useToast();

  const handleViewDetails = (appointment: AppointmentWithPatient) => {
    setSelectedEvent({ resource: appointment });
  };

  const columns = getColumns({ onViewDetails: handleViewDetails }); // Pasamos la función a las columnas

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    
    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
      setLoading(true);
      try {
        const profilesMap = new Map<string, UserProfile>();
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        const appointmentsPromises = appointmentSnapshot.docs.map(async (doc) => {
          const appointmentData = doc.data() as Appointment;
          
          if (!appointmentData.appointmentDate || !(appointmentData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita con ID ${doc.id} omitida por fecha inválida.`);
            return null;
          }

          let patientName = appointmentData.patientName || 'Paciente Desconocido';
          let patientEmail = appointmentData.patientEmail || 'N/A';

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
  }, [toast]);

  return (
    <div className="relative">
      <h1 className="text-3xl font-bold mb-4">Centro de Operaciones</h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y administra todas las citas, propuestas y operaciones de la plataforma.
      </p>

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList>
            <TabsTrigger value="appointments">Citas</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas</TabsTrigger>
            <TabsTrigger value="liquidations">Liquidaciones</TabsTrigger>
        </TabsList>
        <TabsContent value="appointments" className="mt-6">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-4">Cargando citas...</p>
                </div>
            ) : (
                <DataTable columns={columns} data={data} />
            )}
        </TabsContent>
        <TabsContent value="proposals" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <p className="text-muted-foreground">Aquí se gestionarán las propuestas enviadas y recibidas.</p>
            </div>
        </TabsContent>
         <TabsContent value="liquidations" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <p className="text-muted-foreground">Aquí se gestionarán las liquidaciones y cuentas por pagar/cobrar a los doctores.</p>
            </div>
        </TabsContent>
      </Tabs>
      
      {/* El panel de detalles ahora es controlado por esta página */}
      {selectedEvent && (
        <AppointmentDetailPanel 
          event={{
            ...selectedEvent,
            start: selectedEvent.resource.appointmentDate instanceof Timestamp ? selectedEvent.resource.appointmentDate.toDate() : new Date(selectedEvent.resource.appointmentDate),
            end: new Date(), // No es relevante para la tabla, pero el componente lo espera
            title: selectedEvent.resource.patientName
          }}
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </div>
  )
}
