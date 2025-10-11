'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User as UserIcon } from 'lucide-react';

export default function ProfilePage() {
  const { user, userProfile } = useAuth();

  if (!user || !userProfile) return null;

  return (
    <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>
        <Card>
        <CardHeader className="text-center">
            <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
            <CardTitle>{userProfile.firstName} {userProfile.lastName}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Nombre</p>
            <p className="font-semibold">{userProfile.firstName}</p>
            </div>
            <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Apellido</p>
            <p className="font-semibold">{userProfile.lastName}</p>
            </div>
            <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">Correo Electrónico</p>
            <p className="font-semibold">{user.email}</p>
            </div>
            <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">ID de Usuario</p>
            <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
            </div>
        </CardContent>
        </Card>
    </div>
  );
}
