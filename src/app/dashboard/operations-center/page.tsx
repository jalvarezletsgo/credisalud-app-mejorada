'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, getDocs, doc, getDoc, Timestamp, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, AppointmentWithPatient, UserProfile, Proposal } from '@/types';
import { getColumns as getAppointmentColumns } from '@/app/dashboard/admin/appointments/columns';
import { DataTable } from '@/app/dashboard/admin/appointments/data-table';
import { HeartPulse, Eye, CheckCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentDetailPanel, CalendarEvent } from '@/app/dashboard/admin/calendar/AppointmentDetailPanel';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import InitialPaymentManager from '@/components/shared/InitialPaymentManager';


// --- Columnas para la tabla de Propuestas ---
const getProposalColumns = ({ onViewDetails }: { onViewDetails: (proposalId: string) => void }): ColumnDef<Proposal>[] => {
  return [
    {
      accessorKey: 'patientName',
      header: 'Paciente',
    },
    {
      accessorKey: 'doctorName',
      header: 'Doctor',
    },
    {
      accessorKey: 'appointmentBudgetAmount',
      header: 'Monto Presupuesto',
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue('appointmentBudgetAmount'));
        return <div className="text-right font-medium">${amount.toFixed(2)}</div>;
      }
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        
        const statusClasses = cn('font-medium rounded-full px-2 py-1 text-xs inline-block', {
            'bg-gray-100 text-gray-800': status === 'draft',
            'bg-blue-100 text-blue-800': status === 'sent',
            'bg-amber-100 text-amber-800': status === 'negotiation',
            'bg-green-100 text-green-800': status === 'approved',
            'bg-red-100 text-red-800': status === 'rejected',
        });
        
        const statusTranslations: { [key: string]: string } = {
          draft: 'Borrador',
          sent: 'Enviada',
          negotiation: 'En Negociación',
          approved: 'Aprobada',
          rejected: 'Rechazada',
        };

        return <span className={statusClasses}>{statusTranslations[status] || status}</span>;
      }
    },
    {
      accessorKey: 'createdAt',
      header: 'Fecha de Creación',
      cell: ({ row }) => {
          const ts = row.getValue('createdAt') as Timestamp;
          if (!ts) return 'N/A';
          return format(ts.toDate(), 'd MMM yyyy', { locale: es });
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        return (
          <Button variant="outline" size="sm" onClick={() => onViewDetails(row.original.id)}>
            <Eye className="mr-2 h-4 w-4" />
            Revisar
          </Button>
        );
      },
    },
  ];
};

const getFormalizationColumns = ({ onManagePayments }: { onManagePayments: (proposal: Proposal) => void }): ColumnDef<Proposal>[] => {
  return [
    { accessorKey: 'patientName', header: 'Paciente' },
    { accessorKey: 'doctorName', header: 'Doctor' },
    {
      accessorKey: 'appointmentBudgetAmount',
      header: 'Monto Plan',
      cell: ({ row }) => `$${(row.original.appointmentBudgetAmount || 0).toFixed(2)}`
    },
    {
      accessorKey: 'contractAcceptedDate',
      header: 'Contrato Aceptado',
      cell: ({ row }) => {
        const ts = row.getValue('contractAcceptedDate') as Timestamp;
        return ts ? format(ts.toDate(), 'd MMM yyyy', { locale: es }) : <span className="text-amber-600">Pendiente</span>;
      }
    },
    {
      id: 'actions',
      cell: ({ row }) => (
        <Button onClick={() => onManagePayments(row.original)} disabled={!row.original.contractAcceptedDate}>
          <CheckCircle className="mr-2 h-4 w-4" />
          Gestionar Aportes
        </Button>
      )
    }
  ];
};


export default function OperationsCenterPage() {
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [formalizationProposals, setFormalizationProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState<CalendarEvent | null>(null);
  const [selectedProposalForPayment, setSelectedProposalForPayment] = useState<Proposal | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  // --- Handlers ---
  const handleViewAppointmentDetails = (appointment: AppointmentWithPatient) => {
    const event: CalendarEvent = {
        title: `${appointment.patientName} ${appointment.patientLastName}`,
        start: appointment.appointmentDate.toDate(),
        end: new Date(appointment.appointmentDate.toDate().getTime() + 60 * 60 * 1000),
        resource: { ...appointment, type: 'firestore' },
    };
    setSelectedAppointment(event);
  };
  
  const handleViewProposalDetails = (proposalId: string) => {
      router.push(`/dashboard/admin/proposals/${proposalId}`);
  };

  const handleManagePayments = (proposal: Proposal) => {
    setSelectedProposalForPayment(proposal);
  };

  // --- Definición de Columnas ---
  const appointmentColumns = getAppointmentColumns({ onViewDetails: handleViewAppointmentDetails });
  const proposalColumns = getProposalColumns({ onViewDetails: handleViewProposalDetails });
  const formalizationColumns = getFormalizationColumns({ onManagePayments: handleManagePayments });

  // --- Effects para Cargar Datos ---
  useEffect(() => {
    const unsubAppointments = onSnapshot(query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc')), async (snapshot) => {
      // ... (lógica de carga de citas, sin cambios)
    });

    const unsubProposals = onSnapshot(query(collection(db, 'proposals'), orderBy('createdAt', 'desc')), (snapshot) => {
      const allProposals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal));
      setProposals(allProposals.filter(p => p.status !== 'approved'));
      setFormalizationProposals(allProposals.filter(p => p.status === 'approved'));
      setLoading(false);
    }, (error) => {
      console.error("Error (Propuestas):", error);
      toast({ variant: "destructive", title: "Error de Conexión", description: "No se pudieron cargar las propuestas." });
      setLoading(false);
    });

    return () => {
      unsubAppointments();
      unsubProposals();
    };
  }, [toast]);

  return (
    <div className="relative">
      <h1 className="text-3xl font-bold mb-4">Centro de Operaciones</h1>
      <p className="text-muted-foreground mb-8">
        Visualiza y administra todas las citas, propuestas y operaciones de la plataforma.
      </p>

      <Tabs defaultValue="appointments" className="w-full">
        <TabsList>
            <TabsTrigger value="appointments">Citas ({appointments.length})</TabsTrigger>
            <TabsTrigger value="proposals">Propuestas en Venta ({proposals.length})</TabsTrigger>
            <TabsTrigger value="formalization">Planes por Formalizar ({formalizationProposals.length})</TabsTrigger>
            <TabsTrigger value="liquidations" disabled>Liquidaciones</TabsTrigger>
        </TabsList>
        
        {loading ? (
            <div className="flex items-center justify-center p-12 rounded-lg border bg-card mt-6">
                <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
                <p className="text-muted-foreground ml-4">Cargando datos operativos...</p>
            </div>
        ) : (
            <>
              <TabsContent value="appointments" className="mt-6">
                  <DataTable columns={appointmentColumns} data={appointments} />
              </TabsContent>

              <TabsContent value="proposals" className="mt-6">
                  <DataTable columns={proposalColumns as ColumnDef<unknown, unknown>[]} data={proposals} />
              </TabsContent>

              <TabsContent value="formalization" className="mt-6">
                  <DataTable columns={formalizationColumns as ColumnDef<unknown, unknown>[]} data={formalizationProposals} />
              </TabsContent>

              <TabsContent value="liquidations" className="mt-6">
                  <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                      <p className="text-muted-foreground">Aquí se gestionarán las liquidaciones y cuentas por pagar/cobrar a los doctores.</p>
                  </div>
              </TabsContent>
            </>
        )}
      </Tabs>
      
      {selectedAppointment && (
        <AppointmentDetailPanel 
          event={selectedAppointment}
          onClose={() => setSelectedAppointment(null)} 
        />
      )}

      <Sheet open={!!selectedProposalForPayment} onOpenChange={() => setSelectedProposalForPayment(null)}>
        <SheetContent className="w-full max-w-3xl sm:max-w-3xl">
          <SheetHeader>
            <SheetTitle>Gestionar Aportes del Plan</SheetTitle>
            <SheetDescription>
              Registra los pagos del paciente para el aporte inicial y los gastos administrativos.
            </SheetDescription>
          </SheetHeader>
          <div className="py-4">
            {selectedProposalForPayment && <InitialPaymentManager proposal={selectedProposalForPayment} />}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
