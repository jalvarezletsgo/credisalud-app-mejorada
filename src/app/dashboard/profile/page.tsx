'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, LogOut, User as UserIcon, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, logOut } = useAuth();

  const handleLogout = async () => {
    try {
      await logOut();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-secondary">
       <header className="bg-background border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
            <ChevronLeft className="h-5 w-5" />
            <span>Volver al Dashboard</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold">
                <HeartPulse className="h-6 w-6 text-primary" />
                <span>CrediSalud</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
              <CardTitle>Mi Perfil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Correo Electrónico</p>
                <p className="font-semibold">{user.email}</p>
              </div>
               <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">ID de Usuario</p>
                <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
              </div>
              <Button onClick={handleLogout} variant="outline" className="w-full">
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
