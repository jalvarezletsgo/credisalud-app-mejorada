'use client'

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse, UserPlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Función para obtener los perfiles de usuario
async function getUsers(): Promise<UserProfile[]> {
  const profilesCol = collection(db, 'profiles');
  const profilesSnapshot = await getDocs(query(profilesCol));
  
  const users = profilesSnapshot.docs.map(doc => {
    const data = doc.data() as UserProfile;
    // Combinamos el nombre y apellido para el filtrado y la ordenación
    return {
      ...data,
      id: doc.id,
      fullName: `${data.firstName || ''} ${data.lastName || ''}`.trim(),
    };
  });

  return users;
}

export default function UserManagementPage() {
  const [data, setData] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'profiles'));
    
    const unsubscribe = onSnapshot(q, async () => {
      setLoading(true);
      const users = await getUsers();
      setData(users);
      setLoading(false);
    });

    return () => unsubscribe(); // Limpiamos la suscripción
  }, []);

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
