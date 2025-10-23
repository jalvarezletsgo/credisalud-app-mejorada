'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, where, getDocs, getDoc, collectionGroup } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile, Proposal, Payment } from '@/types';
import { getColumns as getAppointmentColumns } from '@/app/dashboard/admin/appointments/columns';
import { getColumns as getProposalColumns } from '@/app/dashboard/admin/proposals/table-columns';
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse, Clock, FileText } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from 'next/navigation';

import { PendingPaymentsTable } from './PendingPaymentsTable';
import { PendingAppointmentPaymentsTable } from './PendingAppointmentPaymentsTable';

export interface PaymentWithContext extends Payment {
  proposalId: string;
  patientName: string;
  patientUid: string;
}

export interface AppointmentWithExtras extends AppointmentWithPatient {
    proposal?: Proposal;
}

export default function OperationsCenterPage() {
  const [appointments, setAppointments] = useState<AppointmentWithExtras[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [pendingPlanPayments, setPendingPlanPayments] = useState<PaymentWithContext[]>([]);
  const [pendingAppointmentPayments, setPendingAppointmentPayments] = useState<AppointmentWithPatient[]>([]);
  const [preCompletedAppointments, setPreCompletedAppointments] = useState<AppointmentWithExtras[]>([]);
  
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const appointmentColumns = getAppointmentColumns();
  const proposalColumns = getProposalColumns();

  useEffect(() => {
    setLoading(true);

    const qAppointments = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    
    const unsubscribeAppointments = onSnapshot(qAppointments, async (appointmentSnapshot) => {
        try {
            const proposalsSnapshot = await getDocs(collection(db, 'proposals'));
            const proposalsMap = new Map<string, Proposal>();
            proposalsSnapshot.forEach(doc => {
                proposalsMap.set(doc.data().appointmentId, { id: doc.id, ...doc.data() } as Proposal);
            });

            const appointmentsData = appointmentSnapshot.docs.map(doc => {
                const appointment = { ...doc.data(), id: doc.id } as AppointmentWithPatient;
                const proposal = proposalsMap.get(appointment.id);
                return { ...appointment, proposal };
            });

            setAppointments(appointmentsData);
            setPendingAppointmentPayments(appointmentsData.filter(app => app.status === 'pending_payment_confirmation'));
            setPreCompletedAppointments(appointmentsData.filter(app => app.status === 'pre_completada'));

        } catch (error) {
            console.error("Error procesando citas y propuestas:", error);
            toast({ variant: "destructive", title: "Error de Datos", description: "No se pudieron cargar los datos completos de citas." });
        } finally {
            setLoading(false);
        }
    }, (error) => {
        console.error("Error en la suscripción de citas:", error);
        toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudo conectar a la base de datos de citas." });
        setLoading(false);
    });

    const qProposals = query(collection(db, 'proposals'), orderBy('createdAt', 'desc'));
    const unsubscribeProposals = onSnapshot(qProposals, (snapshot) => {
        const proposalsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal));
        setProposals(proposalsData);
    }, (error) => {
        console.error("Error en la suscripción de propuestas:", error);
    });

    // Suscripción a la subcolección 'payments' con estado 'pending'
    const qPayments = query(collectionGroup(db, 'payments'), where('status', '==', 'pending'));
    const unsubscribePayments = onSnapshot(qPayments, async (snapshot) => {
        const paymentsData: PaymentWithContext[] = [];
        for (const paymentDoc of snapshot.docs) {
            const payment = { id: paymentDoc.id, ...paymentDoc.data() } as Payment;
            const proposalRef = paymentDoc.ref.parent.parent; // proposals/{proposalId}
            if (proposalRef) {
                const proposalSnap = await getDoc(proposalRef);
                if (proposalSnap.exists()) {
                    const proposalData = proposalSnap.data() as Proposal;
                    paymentsData.push({
                        ...payment,
                        proposalId: proposalRef.id,
                        patientName: proposalData.patientName,
                        patientUid: proposalData.patientUid,
                    });
                }
            }
        }
        setPendingPlanPayments(paymentsData);
    }, (error) => {
        console.error("Error en la suscripción de pagos:", error);
    });
    
    return () => {
      unsubscribeAppointments();
      unsubscribeProposals();
      unsubscribePayments();
    };
  }, [toast]);
  
  const totalPendingPayments = pendingPlanPayments.length + pendingAppointmentPayments.length;
  const totalPreCompleted = preCompletedAppointments.length;

  return (
    <div className="relative">
      <h1 className="text-3xl font-bold mb-4">Centro de Operaciones</h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y administra todas las citas, propuestas y operaciones de la plataforma.
      </p>

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
             <TabsTrigger value="verification">
                Por Verificar 
                {totalPreCompleted > 0 && <span className="ml-2 bg-amber-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{totalPreCompleted}</span>}
            </TabsTrigger>
            <TabsTrigger value="pending_payments">
                Pagos Pendientes
                {totalPendingPayments > 0 && <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{totalPendingPayments}</span>}
            </TabsTrigger>
            <TabsTrigger value="appointments">Todas las Citas</TabsTrigger>
            <TabsTrigger value="proposals">
                Propuestas
                {proposals.length > 0 && <span className="ml-2 bg-blue-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{proposals.length}</span>}
            </TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="mt-6">
            <h2 className="text-xl font-bold mb-4">Citas Reportadas por Pacientes</h2>
             <p className="text-sm text-muted-foreground mb-4">
                Estos pacientes han confirmado su asistencia vía correo. Contacta al doctor para verificar y proceder.
            </p>
             {loading ? (
                 <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                </div>
            ) : (
                <DataTable columns={appointmentColumns} data={preCompletedAppointments} />
            )}
        </TabsContent>
        
        <TabsContent value="pending_payments" className="mt-6 space-y-8">
            {loading ? (
                <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <Clock className="h-10 w-10 animate-pulse text-primary" />
                </div>
            ) : (
                <>
                    <PendingAppointmentPaymentsTable appointments={pendingAppointmentPayments} />
                    <PendingPaymentsTable payments={pendingPlanPayments} /> 
                </>
            )}
        </TabsContent>
        
        <TabsContent value="appointments" className="mt-6">
             {loading ? (
                 <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                </div>
            ) : (
                <DataTable columns={appointmentColumns} data={appointments} />
            )}
        </TabsContent>
        <TabsContent value="proposals" className="mt-6">
            {loading ? (
                 <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <FileText className="h-10 w-10 animate-pulse text-primary" />
                </div>
            ) : (
                <DataTable columns={proposalColumns} data={proposals} />
            )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
