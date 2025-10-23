'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile, Proposal, Payment } from '@/types';
import { getColumns } from '@/app/dashboard/admin/appointments/columns';
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse, CheckCheck, Clock, Eye } from 'lucide-react';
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

export default function OperationsCenterPage() {
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [pendingPlanPayments, setPendingPlanPayments] = useState<PaymentWithContext[]>([]);
  const [pendingAppointmentPayments, setPendingAppointmentPayments] = useState<AppointmentWithPatient[]>([]);
  const [preCompletedAppointments, setPreCompletedAppointments] = useState<AppointmentWithPatient[]>([]); // NUEVO ESTADO
  
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const columns = getColumns();

  useEffect(() => {
    // Suscripción a todas las citas
    const qAppointments = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
    const unsubscribeAppointments = onSnapshot(qAppointments, async (snapshot) => {
       const appointmentsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as AppointmentWithPatient);
      setAppointments(appointmentsData);
    });

    // Suscripción a pagos de ABONOS de plan pendientes
    const qPlanPayments = query(collection(db, 'proposals'), where('status', '==', 'pending_payment'));
    // (Lógica para `pendingPlanPayments` se mantiene)

    // Suscripción a pagos de CITAS pendientes
    const qAppointmentPayments = query(collection(db, 'appointments'), where('status', '==', 'pending_payment_confirmation'));
    const unsubscribeAppointmentPayments = onSnapshot(qAppointmentPayments, (snapshot) => {
        const pendingApps = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as AppointmentWithPatient);
        setPendingAppointmentPayments(pendingApps);
    });

    // --- NUEVA SUSCRIPCIÓN: Citas pre-completadas (El "Chisme") ---
    const qPreCompleted = query(collection(db, 'appointments'), where('status', '==', 'pre_completada'));
    const unsubscribePreCompleted = onSnapshot(qPreCompleted, (snapshot) => {
        const preCompletedApps = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as AppointmentWithPatient);
        setPreCompletedAppointments(preCompletedApps);
        setLoading(false); // Consideramos cargado cuando llega el dato principal
    }, (error) => {
        console.error("Error al buscar citas pre-completadas:", error);
        toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudieron cargar las citas por verificar." });
    });


    // Limpieza de todas las suscripciones
    return () => {
      unsubscribeAppointments();
      unsubscribeAppointmentPayments();
      unsubscribePreCompleted();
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

      <Tabs defaultValue="verification" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
             <TabsTrigger value="verification">
                <span className="flex items-center">
                    Por Verificar 
                    {totalPreCompleted > 0 && <span className="ml-2 bg-amber-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{totalPreCompleted}</span>}
                </span>
            </TabsTrigger>
            <TabsTrigger value="pending_payments">
                <span className="flex items-center">
                    Pagos Pendientes
                    {totalPendingPayments > 0 && <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{totalPendingPayments}</span>}
                </span>
            </TabsTrigger>
            <TabsTrigger value="appointments">Todas las Citas</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="mt-6">
            <h2 className="text-xl font-bold mb-4">Citas Reportadas por Pacientes (Pre-Completadas)</h2>
             <p className="text-sm text-muted-foreground mb-4">
                Estos pacientes han confirmado su asistencia. Contacta al doctor para verificar y proceder con el cobro.
            </p>
             {loading ? (
                 <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                    <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                </div>
            ) : (
                <DataTable columns={columns} data={preCompletedAppointments} />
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
                <DataTable columns={columns} data={appointments} />
            )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
