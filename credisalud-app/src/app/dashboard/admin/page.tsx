
'use client'

import { useFirebase } from '@/app/providers';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users, Calendar, FileCheck } from 'lucide-react';


export default function AdminDashboardPage() {
  const { user, signOut } = useFirebase();

  // La seguridad ya está manejada por el layout, aquí solo mostramos el contenido.
  
  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-800">Panel de Administrador</h1>
            <p className="text-muted-foreground">Bienvenido de nuevo, {user?.displayName || user?.email}!</p>
        </div>
        <Button 
          onClick={signOut} 
          variant="outline"
          className="w-full sm:w-auto"
        >
          Cerrar Sesión
        </Button>
      </header>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gestión de Citas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Calendario Global</div>
            <p className="text-xs text-muted-foreground pt-2">
              Visualiza y gestiona todas las citas del sistema.
            </p>
             <Button asChild className="mt-4 w-full">
                <Link href="/dashboard/admin/appointments">Ir al Calendario</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gestión de Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Perfiles y Roles</div>
            <p className="text-xs text-muted-foreground pt-2">
              Administra los roles y datos de los usuarios.
            </p>
             <Button asChild className="mt-4 w-full">
                <Link href="/dashboard/admin/users">Gestionar Usuarios</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Formalización</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Revisión de Planes</div>
            <p className="text-xs text-muted-foreground pt-2">
              Aprueba y revisa los planes de financiamiento.
            </p>
             <Button asChild className="mt-4 w-full" disabled>
                <Link href="#">Ir a Formalización</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

       <Card>
          <CardHeader>
            <CardTitle>Resumen Rápido</CardTitle>
            <CardDescription>
                Este es el centro de control para CrediSalud. Desde aquí puedes gestionar citas,
                usuarios, servicios y ver reportes detallados del ecosistema.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
             <p className="text-sm text-muted-foreground">Usa los enlaces de arriba para navegar a las diferentes secciones.</p>
          </CardContent>
        </Card>

    </div>
  );
}
