'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, Timestamp, where, collectionGroup } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile, Proposal, Payment } from '@/types';
import { getColumns } from '@/app/dashboard/admin/appointments/columns';
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse, CheckCheck, Clock } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentDetailPanel } from '@/app/dashboard/admin/calendar/page';
import { PendingPaymentsTable } from './PendingPaymentsTable';

export interface PaymentWithContext extends Payment {
  proposalId: string;
  patientName: string;
  patientUid: string;
}

export default function OperationsCenterPage() {
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [pendingPayments, setPendingPayments] = useState<PaymentWithContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<{ resource: AppointmentWithPatient } | null>(null);
  const { toast } = useToast();

  const handleViewDetails = (appointment: AppointmentWithPatient) => {
    setSelectedEvent({ resource: appointment });
  };

  const columns = getColumns({ onViewDetails: handleViewDetails });

  useEffect(() => {
    // Listener para citas
    const qAppointments = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    const unsubscribeAppointments = onSnapshot(qAppointments, async (snapshot) => {
      // ... la lógica existente para obtener citas ...
       const appointmentsData = await Promise.all(snapshot.docs.map(async (doc) => {
          const app = doc.data() as Appointment;
          return { ...app, id: doc.id } as AppointmentWithPatient;
      }));
      setAppointments(appointmentsData);
    }, (error) => {
      console.error("Error en la suscripción de citas:", error);
      toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudieron cargar las citas." });
    });

    // Listener para pagos pendientes
    const qPayments = query(collectionGroup(db, 'payments'), where('status', '==', 'pending'));
    const unsubscribePayments = onSnapshot(qPayments, async (snapshot) => {
        const paymentsData = await Promise.all(snapshot.docs.map(async (paymentDoc) => {
            const payment = paymentDoc.data() as Payment;
            const proposalRef = paymentDoc.ref.parent.parent;
            if (!proposalRef) return null;

            const proposalSnap = await getDoc(proposalRef);
            if (!proposalSnap.exists()) return null;

            const proposal = proposalSnap.data() as Proposal;
            return {
                ...payment,
                id: paymentDoc.id,
                proposalId: proposalRef.id,
                patientName: proposal.patientName,
                patientUid: proposal.patientUid,
            } as PaymentWithContext;
        }));

        setPendingPayments(paymentsData.filter((p): p is PaymentWithContext => p !== null));
        setLoading(false); // Marcar la carga como completa después de obtener los pagos
    }, (error) => {
        console.error("Error en la suscripción de pagos:", error);
        toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudieron cargar los pagos pendientes." });
        setLoading(false);
    });

    return () => {
      unsubscribeAppointments();
      unsubscribePayments();
    };
  }, [toast]);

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
                    {pendingPayments.length > 0 && <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{pendingPayments.length}</span>}
                </span>
            </TabsTrigger>
            <TabsTrigger value="liquidations">Liquidaciones</TabsTrigger>
        </TabsList>
        <TabsContent value="appointments" className="mt-6">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-4">Cargando citas...</p>
                </div>
            ) : (
                <DataTable columns={columns} data={appointments} />
            )}
        </TabsContent>
        <TabsContent value="proposals" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Aquí se gestionarán las propuestas enviadas y recibidas.</p>
            </div>
        </TabsContent>
        <TabsContent value="pending_payments" className="mt-6">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <Clock className="h-10 w-10 animate-pulse text-primary" />
                    <p className="text-muted-foreground ml-4">Buscando pagos pendientes...</p>
                </div>
            ) : (
                <PendingPaymentsTable payments={pendingPayments} />
            )}
        </TabsContent>
         <TabsContent value="liquidations" className="mt-6">
            <div className="flex items-center justify-center p-12 rounded-lg border-2 border-dashed">
                <p className="text-muted-foreground">Aquí se gestionarán las liquidaciones y cuentas por pagar/cobrar a los doctores.</p>
            </div>
        </TabsContent>
      </Tabs>
      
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
