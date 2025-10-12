'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { AppointmentWithPatient } from '@/types'
import { Timestamp, doc, runTransaction } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, CheckCircle, XCircle, CalendarClock, DollarSign, CheckSquare } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { toast } from '@/components/ui/use-toast';

// Lógica de actualización de estado de cita y Credi-Pulso
const handleUpdateStatus = async (appointment: AppointmentWithPatient, status: 'confirmada' | 'cancelada' | 'completada') => {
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
      const referrerId = profileData.referrerId; // Obtenemos el ID del "padrino"

      // 1. Actualiza el estado de la cita
      transaction.update(appointmentRef, { status });

      // 2. Ajusta CrediPulse basado en el cambio de estado
      if (status === 'cancelada' && currentStatus !== 'cancelada') {
        const newPulse = Math.max(0, currentPulse - 50); // Penalización por inasistencia/cancelación
        transaction.update(profileRef, { crediPulse: newPulse });
        toast({
            title: "Cita Cancelada",
            description: `Se han restado 50 puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
        // Lógica futura para el referido
        if (referrerId) {
             toast({
                variant: "destructive",
                title: "Impacto al Referido (Simulación)",
                description: `Se restarían 10 puntos al padrino (${referrerId}) por la cancelación.`,
            });
        }
      } else if (status === 'completada' && currentStatus !== 'completada') {
        const newPulse = currentPulse + 30; // Premio por asistencia confirmada
        transaction.update(profileRef, { crediPulse: newPulse });
         toast({
            title: "Cita Completada y Credi-Pulso Actualizado",
            description: `Se han sumado 30 puntos al paciente. Nuevo pulso: ${newPulse}`,
        });
         // Lógica futura para el referido
        if (referrerId) {
             toast({
                title: "Impacto al Referido (Simulación)",
                description: `Se sumarían puntos al padrino (${referrerId}) por la asistencia del referido.`,
            });
        }
      } else if (status === 'confirmada') {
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

export const columns: ColumnDef<AppointmentWithPatient>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'patientName',
    header: 'Paciente',
  },
  {
    accessorKey: 'specialty',
    header: 'Especialidad',
  },
  {
    accessorKey: 'doctorName',
    header: 'Doctor',
  },
  {
    // CORRECCIÓN: Usar 'appointmentDate' para el accesor
    accessorKey: 'appointmentDate',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Fecha y Hora
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      // CORRECCIÓN: Usar 'appointmentDate' para obtener el valor
      const timestamp = row.getValue('appointmentDate') as Timestamp
      if (!timestamp || typeof timestamp.toDate !== 'function') return <div className="text-left text-muted-foreground">Fecha inválida</div>;
      const date = timestamp.toDate()
      return <div className="text-left">{format(date, "d MMM yyyy, h:mm a", { locale: es })}</div>
    },
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      
      const statusTranslations: { [key: string]: string } = {
        programada: 'Programada',
        confirmada: 'Confirmada',
        cancelada: 'Cancelada',
        completada: 'Completada',
        clinic_payment_pending: 'Pendiente de Pago en Clínica',
      };
      const translatedStatus = statusTranslations[status] || status;

      const statusClasses = cn('font-medium rounded-full px-2 py-1 text-xs inline-flex items-center gap-1', {
        'bg-blue-100 text-blue-800': status === 'programada',
        'bg-green-100 text-green-800': status === 'confirmada',
        'bg-red-100 text-red-800': status === 'cancelada',
        'bg-purple-100 text-purple-800': status === 'completada', // Color cambiado para diferenciar
        'bg-yellow-100 text-yellow-800': status === 'clinic_payment_pending',
      });
      
      let Icon = CalendarClock;
      if (status === 'confirmada') Icon = CheckCircle;
      if (status === 'cancelada') Icon = XCircle;
      if (status === 'completada') Icon = CheckSquare;
      if (status === 'clinic_payment_pending') Icon = DollarSign;

      return (
        <span className={statusClasses}>
          <Icon className="h-3 w-3" />
          {translatedStatus}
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
            <DropdownMenuItem
              onClick={() => handleUpdateStatus(appointment, 'confirmada')}
              disabled={appointment.status !== 'programada' && appointment.status !== 'clinic_payment_pending'}
            >
              Confirmar Cita
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleUpdateStatus(appointment, 'completada')}
              disabled={appointment.status !== 'confirmada'}
            >
              Marcar como Completada
            </DropdownMenuItem>
             <DropdownMenuItem
              onClick={() => handleUpdateStatus(appointment, 'cancelada')}
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              disabled={['cancelada', 'completada'].includes(appointment.status)}
            >
              Cancelar Cita
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(appointment.patientEmail)}
            >
              Copiar Email Paciente
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
