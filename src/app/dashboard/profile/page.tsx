'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { User as UserIcon, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function ProfilePage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  if (!user || !userProfile) return null;

  const handleCopyCode = () => {
    if (userProfile.referralCode) {
      navigator.clipboard.writeText(userProfile.referralCode);
      toast({
        title: '¡Copiado!',
        description: 'Tu código de referido ha sido copiado al portapapeles.',
      });
    }
  };


  return (
    <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>
        <Card>
        <CardHeader className="text-center">
            <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
            <CardTitle>{userProfile.nombre || user.email?.split('@')[0]}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Nombre Completo</p>
                <p className="font-semibold">{userProfile.nombre}</p>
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
        {userProfile.referralCode && (
            <CardFooter className="flex-col items-start gap-2 border-t pt-6">
                 <p className="text-sm font-medium text-muted-foreground">Tu Código de Referido (ADN CrediSalud)</p>
                 <div className="flex items-center justify-between w-full p-3 rounded-md bg-secondary">
                    <p className="font-mono text-lg font-bold text-primary tracking-widest">{userProfile.referralCode}</p>
                    <Button variant="ghost" size="icon" onClick={handleCopyCode}>
                        <Copy className="h-5 w-5" />
                    </Button>
                 </div>
                 <p className="text-xs text-muted-foreground mt-2">Comparte este código con tus amigos y familiares para ganar recompensas.</p>
            </CardFooter>
        )}
        </Card>
    </div>
  );
}
