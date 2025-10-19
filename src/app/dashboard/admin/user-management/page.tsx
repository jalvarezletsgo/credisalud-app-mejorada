'use client'

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse, UserPlus, Trash2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { ensureAdminRole } from './actions';
import { useToast } from '@/components/ui/use-toast';

// Función para obtener los perfiles de usuario
async function getUsers(): Promise<UserProfile[]> {
  const profilesCol = collection(db, 'profiles');
  const profilesSnapshot = await onSnapshot(query(profilesCol));
  
  const users = profilesSnapshot.docs.map(doc => {
    const data = doc.data() as UserProfile;
    // Combinamos el nombre y apellido para el filtrado y la ordenación
    return {
      ...data,
      id: doc.id,
      fullName: `${data.nombre || ''} ${data.apellido || ''}`.trim(),
    };
  });

  return users;
}

export default function UserManagementPage() {
  const [data, setData] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFixing, setIsFixing] = useState(false);
  const { user } = useAuth(); // Get the authenticated user from our context
  const { toast } = useToast(); // Hook for showing toasts

  useEffect(() => {
    const q = query(collection(db, 'profiles'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      setLoading(true);
      try {
        const users = snapshot.docs.map(doc => {
            const data = doc.data() as UserProfile;
            return {
              ...data,
              id: doc.id,
              fullName: `${data.nombre || ''} ${data.apellido || ''}`.trim(),
            };
          });
        setData(users);
      } catch (error) {
        console.error("Failed to fetch users, likely a permissions issue.", error);
        toast({ variant: 'destructive', title: 'Error de Permisos', description: 'No se pudieron cargar los usuarios.' });
      }
      setLoading(false);
    }, (error) => {
        console.error("Snapshot error:", error);
        toast({ variant: 'destructive', title: 'Error de Conexión', description: 'No se pudo conectar a la base de datos.' });
    });

    return () => unsubscribe();
  }, [toast]);

  const handleFixPermissions = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'No se pudo encontrar un usuario autenticado. Por favor, recarga la página.',
      });
      return;
    }

    setIsFixing(true);
    const result = await ensureAdminRole(user.uid);
    setIsFixing(false);

    if (result.success) {
      toast({
        title: '¡Permisos Corregidos!',
        description: result.message || 'Tu rol de administrador ha sido asignado. La página se actualizará.',
        className: 'bg-green-600 text-white',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error al Corregir Permisos',
        description: result.error || 'Ocurrió un error inesperado al intentar asignar el rol.',
      });
    }
  };

  return (
    <div className="container mx-auto py-4 px-0">
      <div className="flex justify-between items-center mb-4">
        <div>
            <h1 className="text-3xl font-bold">Gestión de Usuarios</h1>
            <p className="text-muted-foreground">
                Visualiza y gestiona todos los perfiles y roles de los usuarios del sistema.
            </p>
        </div>
        <div className="flex gap-2">
            <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Limpiar Datos de Prueba
            </Button>
            <Button onClick={handleFixPermissions} disabled={isFixing}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                {isFixing ? 'Corrigiendo...' : 'Corregir Permisos de Admin'}
            </Button>
            <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Añadir Miembro
            </Button>
        </div>
      </div>
      
      {loading ? (
          <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground ml-4">Cargando usuarios...</p>
          </div>
      ) : (
        <DataTable columns={columns} data={data} />
      )}
    </div>
  )
}
