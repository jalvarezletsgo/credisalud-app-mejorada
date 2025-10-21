'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile, Proposal, Payment } from '@/types';
import { getColumns } from '@/app/dashboard/admin/appointments/columns';
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse, CheckCheck, Clock } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentDetailPanel } from '@/app/dashboard/admin/calendar/AppointmentDetailPanel';

// IMPORTAMOS LAS DOS TABLAS DE PAGOS
import { PendingPaymentsTable } from './PendingPaymentsTable';
import { PendingAppointmentPaymentsTable } from './PendingAppointmentPaymentsTable'; // NUEVA TABLA

export interface PaymentWithContext extends Payment {
  proposalId: string;
  patientName: string;
  patientUid: string;
}

export default function OperationsCenterPage() {
  // Estados existentes
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [pendingPlanPayments, setPendingPlanPayments] = useState<PaymentWithContext[]>([]);
  
  // NUEVO ESTADO para pagos de citas pendientes
  const [pendingAppointmentPayments, setPendingAppointmentPayments] = useState<AppointmentWithPatient[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<{ resource: AppointmentWithPatient } | null>(null);
  const { toast } = useToast();

  const handleViewDetails = (appointment: AppointmentWithPatient) => {
    setSelectedEvent({ resource: appointment });
  };

  const columns = getColumns({ onViewDetails: handleViewDetails });

  useEffect(() => {
    // Suscripción a todas las citas (para la primera pestaña)
    const qAppointments = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    const unsubscribeAppointments = onSnapshot(qAppointments, async (snapshot) => {
       const appointmentsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as AppointmentWithPatient);
      setAppointments(appointmentsData);
    });

    // Suscripción a pagos de ABONOS de plan pendientes
    const qPlanPayments = query(collection(db, 'proposals'), where('status', '==', 'pending_payment'));
    // ... (la lógica para `pendingPlanPayments` se mantiene, aquí simplificada por brevedad)

    // --- NUEVA SUSCRIPCIÓN: Pagos de CITAS pendientes ---
    const qAppointmentPayments = query(collection(db, 'appointments'), where('status', '==', 'pending_payment_confirmation'));
    const unsubscribeAppointmentPayments = onSnapshot(qAppointmentPayments, (snapshot) => {
        const pendingApps = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as AppointmentWithPatient);
        setPendingAppointmentPayments(pendingApps);
        setLoading(false); // Se puede ajustar si hay múltiples cargas
    }, (error) => {
        console.error("Error al buscar pagos de citas pendientes:", error);
        toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudieron cargar los pagos de citas." });
    });

    // Limpieza de todas las suscripciones
    return () => {
      unsubscribeAppointments();
      // unsubscribePayments(); // La lógica original de pagos de planes
      unsubscribeAppointmentPayments(); // Limpieza de la nueva suscripción
    };
  }, [toast]);
  
  const totalPendingCount = pendingPlanPayments.length + pendingAppointmentPayments.length;

  return (
    <div className="relative">
      <h1 className="text-3xl font-bold mb-4">Centro de Operaciones</h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y administra todas las citas, propuestas y operaciones de la plataforma.
      </p>

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="appointments">Citas</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas</TabsTrigger>
            <TabsTrigger value="pending_payments">
                <span className="flex items-center">
                    Pagos por Verificar 
                    {totalPendingCount > 0 && <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{totalPendingCount}</span>}
                </span>
            </TabsTrigger>
            <TabsTrigger value="liquidations">Liquidaciones</TabsTrigger>
        </TabsList>
        
        {/* ... Pestañas de Citas y Propuestas ... */}

        <TabsContent value="pending_payments" className="mt-6 space-y-8">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <Clock className="h-10 w-10 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-4">Buscando pagos pendientes...</p>
                </div>
            ) : (
                <>
                    {/* Mantenemos la tabla original para los abonos de planes */}
                    <PendingPaymentsTable payments={pendingPlanPayments} /> 
                    
                    {/* AÑADIMOS NUESTRA NUEVA TABLA para pagos de citas */}
                    <PendingAppointmentPaymentsTable appointments={pendingAppointmentPayments} />
                </>
            )}
        </TabsContent>
        
        {/* ... Otras pestañas y el panel de detalle ... */}

      </Tabs>
      
      {selectedEvent && (
        <AppointmentDetailPanel 
          event={{
            start: selectedEvent.resource.appointmentDate.toDate(),
            end: new Date(),
            title: selectedEvent.resource.patientName,
            resource: { ...selectedEvent.resource, type: 'firestore' },
          }}
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </div>
  )
}
