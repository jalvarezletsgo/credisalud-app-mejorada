'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { AppointmentWithPatient } from '@/types'
import { Timestamp } from 'firebase/firestore'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, Eye, FileText, CheckCircle, Clock, AlertTriangle, BadgeCent, HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

const capitalizeWords = (str: string | undefined): string => {
  if (!str) return 'N/A';
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

const getStatusConfig = (status: string | undefined) => {
  const defaultConfig = { text: 'Desconocido', classes: 'bg-gray-100 text-gray-800', icon: HelpCircle };
  if (!status) return defaultConfig;

  const statusMap: { [key: string]: { text: string; classes: string; icon: React.ElementType } } = {
    programada: { text: 'Programada', classes: 'bg-blue-100 text-blue-800', icon: Clock },
    confirmada: { text: 'Confirmada', classes: 'bg-green-100 text-green-800', icon: CheckCircle },
    pre_completada: { text: 'Paciente Finalizó', classes: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
    completada: { text: 'Completada', classes: 'bg-purple-100 text-purple-800', icon: CheckCircle },
    pending_payment_confirmation: { text: 'Por Confirmar Pago', classes: 'bg-orange-100 text-orange-800', icon: BadgeCent },
  };

  return statusMap[status] || { ...defaultConfig, text: capitalizeWords(status) };
}

export const getColumns = (router: AppRouterInstance): ColumnDef<AppointmentWithPatient>[] => {
  return [
  {
    accessorKey: 'patientName',
    header: 'Paciente',
    cell: ({ row }) => {
      return (
        <div className="font-medium">{
          capitalizeWords(row.original.patientName)}
        </div>
      );
    },
  },
  {
    accessorKey: 'specialty',
    header: 'Especialidad',
    cell: ({ row }) => capitalizeWords(row.getValue('specialty')),
  },
  {
    accessorKey: 'appointmentDate',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Fecha de Cita
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const timestamp = row.getValue('appointmentDate') as Timestamp
      const date = timestamp?.toDate ? timestamp.toDate() : new Date(0); 
      return <div className="text-left">{format(date, "d MMM yyyy, h:mm a", { locale: es })}</div>
    },
  },
  {
    accessorKey: 'status',
    header: 'Estado',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const { text, classes, icon: Icon } = getStatusConfig(status);

      return (
        <span className={cn('font-medium rounded-full px-2 py-1 text-xs inline-flex items-center gap-1', classes)}>
            <Icon className="h-3 w-3" />
            {text}
        </span>
      );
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
              <span className="sr-only">Abrir menú</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Acciones</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => router.push(`/dashboard/admin/appointments/${appointment.id}`)}
            >
              <Eye className="mr-2 h-4 w-4" />
              Ver Detalles de Cita
            </DropdownMenuItem>
            {appointment.proposal && (
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/admin/proposals/${appointment.proposal!.id}`)}
              >
                <FileText className="mr-2 h-4 w-4" />
                Ver Propuesta de Plan
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]};