'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile } from '@/types';
import { ArrowUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';

// Esta es una función auxiliar para capitalizar cadenas
const capitalize = (s: string) => (s && s.charAt(0).toUpperCase() + s.slice(1)) || "";

export const columns: ColumnDef<UserProfile>[] = [
  {
    accessorKey: 'fullName',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Nombre
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      // CORRECCIÓN DEFINITIVA: Simplemente mostrar el valor de 'fullName'
      const fullName = row.getValue('fullName') as string;
      // Lógica de fallback si el nombre está vacío, usando el email.
      return fullName || row.original.email?.split('@')[0] || 'Usuario sin nombre';
    },
  },
  {
    accessorKey: 'email',
    header: 'Correo Electrónico',
  },
  {
    accessorKey: 'role',
    header: 'Rol Actual',
    cell: ({ row }) => {
      const role = row.getValue('role') as string;
      
      // Mapa de traducciones para los roles
      const roleTranslations: { [key: string]: string } = {
        superadmin: 'Super Admin',
        admin: 'Administrador',
        patient: 'Paciente',
        vendor: 'Vendedor',
        doctor: 'Doctor',
        assistant: 'Asistente',
        guest: 'Invitado',
      };
      
      const displayRole = roleTranslations[role] || capitalize(role) || 'Sin rol';
      
      return <span className="px-2 py-1 text-xs font-medium rounded-full bg-secondary text-secondary-foreground">{displayRole}</span>;
    },
  },
];
