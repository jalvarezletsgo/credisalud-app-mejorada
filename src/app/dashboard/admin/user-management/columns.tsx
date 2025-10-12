'use client';

import { ColumnDef } from '@tanstack/react-table';
import { UserProfile } from '@/types';
import { ArrowUpDown, Eye } from 'lucide-react';

import { Button } from '@/components/ui/button';

// Esta es una función auxiliar para capitalizar el rol
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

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
        // CORREGIDO: Usamos 'nombre' y 'apellido' como nos indicaste.
        const nombre = row.original.nombre || '';
        const apellido = row.original.apellido || '';
        const fullName = `${nombre} ${apellido}`.trim();
        
        // Si el nombre sigue vacío, usamos el email como fallback.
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
      return <span className="px-2 py-1 text-xs font-medium rounded-full bg-secondary text-secondary-foreground">{capitalize(role)}</span>;
    },
  },
  {
    id: 'actions',
    header: 'Acciones',
    cell: ({ row }) => {
      const user = row.original;
 
      return (
        <Button variant="outline" size="sm">
            <Eye className="mr-2 h-4 w-4" />
            Ver/Gestionar
        </Button>
      )
    },
  },
];
