'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, logOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logOut();
      // El AuthContext se encarga de la redirección
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      // Opcional: mostrar un toast de error
    }
  };

  if (!user) {
    return null; // El layout del dashboard se encarga de la redirección
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Mi Perfil</CardTitle>
          <CardDescription>
            Aquí puedes ver la información de tu cuenta y gestionar tu sesión.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">
              Correo Electrónico
            </p>
            <p className="text-lg">{user.email}</p>
          </div>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium text-muted-foreground">
              ID de Usuario
            </p>
            <p className="text-mono text-sm">{user.uid}</p>
          </div>
          <Button onClick={handleLogout} variant="destructive" className="w-full sm:w-auto">
            Cerrar Sesión
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
