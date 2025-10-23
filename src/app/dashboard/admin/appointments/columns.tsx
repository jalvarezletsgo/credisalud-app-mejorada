
'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { AppointmentWithPatient, Proposal } from '@/types'
import { Timestamp, doc, runTransaction, collection, addDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, CheckCircle, XCircle, CalendarClock, DollarSign, CheckSquare, RotateCcw, Eye, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { useRouter } from 'next/navigation'
import { calculateFinancials, calculateConsultationFees } from '@/features/finance/services/financialService'

const capitalizeWords = (str: string | undefined): string => {
  if (!str) return 'N/A';
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

const formatCurrency = (amount: number | undefined) => {
    if (typeof amount !== 'number' || isNaN(amount)) {
        return '$0.00';
    }
    return `$${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}


// Lógica de actualización de estado de cita y Credi-Pulso
const handleUpdateStatus = async (appointment: AppointmentWithPatient, status: 'confirmada' | 'cancelada' | 'completada' | 'paid_at_clinic', toast: (options: any) => void) => {
  if (!appointment.patientId) {
    console.error("Error: patientId no está definido en la cita.");
    toast({
        variant: "destructive",
        title: "Error de Datos",
        description: "No se pudo encontrar el ID del paciente para esta cita.",
    });
    return;
  }
  
  const appointmentRef = doc(db, 'appointments', appointment.id);
  const profileRef = doc(db, 'profiles', appointment.patientId);

  try {
    await runTransaction(db, async (transaction) => {
      const profileDoc = await transaction.get(profileRef);
      if (!profileDoc.exists()) {
        throw new Error("El perfil del paciente no fue encontrado.");
      }

      const currentStatus = appointment.status;
      const profileData = profileDoc.data();
      const currentPulse = (profileData.crediPulse || 0) as number;
      const referrerId = profileData.referrerId; 

      const newDbStatus = status === 'paid_at_clinic' ? 'confirmada' : status;
      transaction.update(appointmentRef, { status: newDbStatus });

      if (status === 'cancelada' && currentStatus !== 'cancelada') {
        const newPulse = Math.max(0, currentPulse - 50);
        transaction.update(profileRef, { crediPulse: newPulse });
        toast({
            title: "Cita Cancelada",
            description: `Se han restado 50 puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
        if (referrerId) {
             toast({
                variant: "destructive",
                title: "Impacto al Referido (Simulación)",
                description: `Se restarían 10 puntos al padrino (${referrerId}) por la cancelación.`,
            });
        }
      } else if ((status === 'completada' || status === 'paid_at_clinic') && currentStatus !== 'completada') {
        const pointsToAdd = status === 'paid_at_clinic' ? 15 : 30;
        const newPulse = currentPulse + pointsToAdd;
        transaction.update(profileRef, { crediPulse: newPulse });
         toast({
            title: status === 'completada' ? "Cita Completada" : "Pago Registrado",
            description: `Se han sumado ${pointsToAdd} puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
        if (referrerId) {
             toast({
                title: "Impacto al Referido (Simulación)",
                description: `Se sumarían puntos al padrino (${referrerId}) por la asistencia del referido.`,
            });
        }
      } else if (status === 'confirmada' && currentStatus !== 'confirmada') {
         toast({
            title: "Cita Confirmada",
            description: `El estado de la cita ha sido actualizado a 'Confirmada'.`,
        });
      }
    });

  } catch (error: any) {
    console.error("Error al actualizar el estado de la cita: ", error);
    toast({
        variant: "destructive",
        title: "Error en la transacción",
        description: error.message || "No se pudo completar la operación.",
    });
  }
};

const handleCreateProposal = async (appointment: AppointmentWithPatient, toast: (options: any) => void, router: any) => {
    if (!appointment.id) {
         toast({ variant: 'destructive', title: "Error", description: "Esta cita no tiene un ID válido para crear una propuesta." });
         return;
    }
    router.push(`/dashboard/admin/proposals/${appointment.id}`);
};

export const getColumns = (): ColumnDef<AppointmentWithPatient>[] => {
  const { toast } = useToast();
  const router = useRouter();

  return [
    {
      accessorKey: 'patientName',
      header: 'Paciente',
      cell: ({ row }) => capitalizeWords(row.getValue('patientName')),
    },
    {
      accessorKey: 'doctorName',
      header: 'Doctor',
      cell: ({ row }) => capitalizeWords(row.getValue('doctorName')),
    },
    {
      accessorKey: 'appointmentDate',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Fecha Cita
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const timestamp = row.getValue('appointmentDate') as Timestamp
        if (!timestamp || typeof timestamp.toDate !== 'function') return <div className="text-left text-muted-foreground">Fecha inválida</div>;
        const date = timestamp.toDate()
        return <div className="text-left">{format(date, "d MMM yyyy", { locale: es })}</div>
      },
    },
    {
        accessorKey: 'consultationPrice',
        header: 'Costo Consulta',
        cell: ({ row }) => formatCurrency(row.original.consultationPrice),
    },
    {
        id: 'doctorConsultationFee',
        header: 'Pagar a Dr. (Consulta)',
        cell: ({ row }) => {
            const fees = calculateConsultationFees({ consultationPrice: row.original.consultationPrice || 0, referralType: 'direct' });
            return formatCurrency(fees.doctorShare);
        }
    },
    {
        id: 'proposalBudget',
        header: 'Presupuesto Tratamiento',
        cell: ({ row }) => {
            const proposal = row.original.proposal;
            return formatCurrency(proposal?.appointmentBudgetAmount);
        }
    },
    {
        id: 'adminFee',
        header: 'G. Admin (4%)',
        cell: ({ row }) => {
            const proposal = row.original.proposal;
            if (!proposal) return '$0.00';
            const financials = calculateFinancials({ doctorBudget: proposal.appointmentBudgetAmount });
            return formatCurrency(financials.adminFee);
        }
    },
    {
        id: 'activationContribution',
        header: 'Aporte p/ Activar',
        cell: ({ row }) => {
            const proposal = row.original.proposal;
            if (!proposal) return '$0.00';
            const financials = calculateFinancials({ 
                doctorBudget: proposal.appointmentBudgetAmount, 
                voluntaryContributionPercent: proposal.doctorMinimumUpfrontPercent,
                crediPulse: 0, // Necesitaríamos el credipulso del paciente aquí
            });
            return formatCurrency(financials.activationContribution);
        }
    },
    {
        id: 'amountToFinance',
        header: 'Monto a Financiar',
        cell: ({ row }) => {
            const proposal = row.original.proposal;
            if (!proposal) return '$0.00';
            const financials = calculateFinancials({ 
                doctorBudget: proposal.appointmentBudgetAmount, 
                voluntaryContributionPercent: proposal.doctorMinimumUpfrontPercent,
                crediPulse: 0,
            });
            return formatCurrency(financials.amountToFinance);
        }
    },
    {
      accessorKey: 'status',
      header: 'Estado Cita',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        
        const statusConfig: { [key: string]: { text: string; classes: string; icon: React.FC<{className: string}> } } = {
          programada: { text: 'Programada', classes: 'bg-blue-100 text-blue-800', icon: CalendarClock },
          confirmada: { text: 'Confirmada', classes: 'bg-green-100 text-green-800', icon: CheckCircle },
          pre_completada: { text: 'Pre-Completada', classes: 'bg-yellow-100 text-yellow-800', icon: Eye },
          completada: { text: 'Completada', classes: 'bg-purple-100 text-purple-800', icon: CheckSquare },
          cancelada: { text: 'Cancelada', classes: 'bg-red-100 text-red-800', icon: XCircle },
          inasistencia_confirmada: { text: 'Inasistencia', classes: 'bg-red-200 text-red-900', icon: XCircle },
          clinic_payment_pending: { text: 'Pend. Pago', classes: 'bg-orange-100 text-orange-800', icon: DollarSign },
        };
        
        const config = statusConfig[status] || { text: status, classes: 'bg-gray-100 text-gray-800', icon: CalendarClock };
        const { text, classes, icon: Icon } = config;

        return (
          <span className={cn('font-medium rounded-full px-2 py-1 text-xs inline-flex items-center gap-1', classes)}>
            <Icon className="h-3 w-3" />
            {text}
          </span>
        )
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => {
        const appointment = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Acciones</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/appointments/${appointment.id}`)}>
                <Eye className="mr-2 h-4 w-4" />
                Ver Expediente
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreateProposal(appointment, toast, router)}>
                <FileText className="mr-2 h-4 w-4" />
                Crear/Ver Presupuesto
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
