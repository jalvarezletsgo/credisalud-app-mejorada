'use client'

import type { ColumnDef } from '@tanstack/react-table'
import type { Proposal } from '@/types'
import { Timestamp } from 'firebase/firestore'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpDown, MoreHorizontal, Eye, FileText, CheckCircle, Mail, Clock, HelpCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import * as React from 'react';

const formatCurrency = (amount: number | undefined) => {
    if (typeof amount !== 'number' || isNaN(amount)) {
        return '$0.00';
    }
    return `$${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const capitalizeWords = (str: string | undefined): string => {
  if (!str) return 'N/A';
  return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

export const getColumns = (router: AppRouterInstance): ColumnDef<Proposal>[] => {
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
      accessorKey: 'createdAt',
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Fecha Creación
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const timestamp = row.getValue('createdAt') as Timestamp
        if (!timestamp || typeof timestamp.toDate !== 'function') return <div className="text-left text-muted-foreground">Fecha inválida</div>;
        const date = timestamp.toDate()
        return <div className="text-left">{format(date, "d MMM yyyy", { locale: es })}</div>
      },
    },
    {
        accessorKey: 'appointmentBudgetAmount',
        header: 'Monto Tratamiento',
        cell: ({ row }) => formatCurrency(row.original.appointmentBudgetAmount),
    },
    {
      accessorKey: 'status',
      header: 'Estado Propuesta',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        
        const statusConfig: { [key: string]: { text: string; classes: string; icon: React.ElementType } } = {
          draft: { text: 'Borrador', classes: 'bg-gray-100 text-gray-800', icon: FileText },
          sent: { text: 'Enviada', classes: 'bg-blue-100 text-blue-800', icon: Mail },
          negotiation: { text: 'En Negociación', classes: 'bg-yellow-100 text-yellow-800', icon: Clock },
          approved: { text: 'Aprobada', classes: 'bg-green-100 text-green-800', icon: CheckCircle },
          rejected: { text: 'Rechazada', classes: 'bg-red-100 text-red-800', icon: Eye },
          active: { text: 'Plan Activo', classes: 'bg-teal-100 text-teal-800', icon: CheckCircle },
        };
        
        const config = statusConfig[status] || { text: capitalizeWords(status), classes: 'bg-gray-200 text-gray-900', icon: HelpCircle };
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
        const proposal = row.original;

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
              <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/proposals/${proposal.id}`)}>
                <Eye className="mr-2 h-4 w-4" />
                Revisar Propuesta
              </DropdownMenuItem>
               <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/appointments/${proposal.appointmentId}`)}>
                <FileText className="mr-2 h-4 w-4" />
                Ir a Expediente de Cita
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]
}
