'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { AppointmentWithPatient, UserProfile } from '@/types'
import { Timestamp, doc, runTransaction } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, CheckCircle, XCircle, CalendarClock } from 'lucide-react'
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

const handleUpdateStatus = async (appointment: AppointmentWithPatient, status: 'confirmada' | 'cancelada') => {
  const appointmentRef = doc(db, 'appointments', appointment.id);
  const profileRef = doc(db, 'profiles', appointment.patientId);

  try {
    await runTransaction(db, async (transaction) => {
      const profileDoc = await transaction.get(profileRef);
      if (!profileDoc.exists()) {
        throw "El perfil del paciente no fue encontrado.";
      }

      // Actualiza el estado de la cita
      transaction.update(appointmentRef, { status });

      // Si se cancela, se aplica penalización
      if (status === 'cancelada' && appointment.status !== 'cancelada') {
        const currentPulse = (profileDoc.data().crediPulse || 0) as number;
        const newPulse = Math.max(0, currentPulse - 50); // Evita puntos negativos
        transaction.update(profileRef, { crediPulse: newPulse });
      }
      
      // Aquí se podrían añadir lógicas para otros cambios de estado, como puntos por asistencia confirmada.
    });

    // El onSnapshot en la página se encargará de refrescar la UI
  } catch (error) {
    console.error("Error updating appointment status: ", error);
    // Aquí se podría mostrar un toast de error al usuario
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
    accessorKey: 'appointmentTimestamp',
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
      const timestamp = row.getValue('appointmentTimestamp') as Timestamp
      const date = timestamp.toDate()
      return <div className="text-left">{format(date, "d MMM yyyy, h:mm a", { locale: es })}</div>
    },
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      
      const statusClasses = cn('capitalize font-medium rounded-full px-2 py-1 text-xs inline-flex items-center gap-1', {
        'bg-blue-100 text-blue-800': status === 'programada',
        'bg-green-100 text-green-800': status === 'confirmada',
        'bg-red-100 text-red-800': status === 'cancelada',
        'bg-gray-100 text-gray-800': status === 'completada',
      })
      
      let Icon = CalendarClock;
      if (status === 'confirmada') Icon = CheckCircle;
      if (status === 'cancelada') Icon = XCircle;

      return (
        <span className={statusClasses}>
          <Icon className="h-3 w-3" />
          {status}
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
              disabled={appointment.status === 'confirmada' || appointment.status === 'cancelada'}
            >
              Confirmar Cita
            </DropdownMenuItem>
             <DropdownMenuItem
              onClick={() => handleUpdateStatus(appointment, 'cancelada')}
              className="text-destructive"
              disabled={appointment.status === 'cancelada'}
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
