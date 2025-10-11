'use client';

import { useAuth } from '@/lib/firebase/authContext';
import { auth } from '@/lib/firebase/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProfilePage() {
  const { user, userProfile, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen"><p>Cargando perfil...</p></div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto p-4 md:p-10">
      <Card>
        <CardHeader>
          <CardTitle>Mi Perfil</CardTitle>
          <CardDescription>Tu información personal en CrediSalud.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p><strong>Nombre:</strong> {userProfile?.name} {userProfile?.lastName}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Rol:</strong> {userProfile?.role}</p>
          <p><strong>UID:</strong> {user.uid}</p>
          <Button onClick={handleLogout} variant="destructive">
            Cerrar Sesión
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
