
'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Gift, Share2, Copy, MessageCircle, Send } from 'lucide-react';
import Image from 'next/image';

export default function ReferPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  if (!user || !userProfile) {
    return <div>Cargando...</div>;
  }

  const referralCode = userProfile.referralCode || '';
  const referralLink = `https://www.credisaludve.com/?ref=${referralCode}`;
  const shareMessage = `¡Únete a Credi-Salud y activa tu financiamiento con mi código de referido! ${referralLink}`;
  const whatsappLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
  const telegramLink = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareMessage)}`;


  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast({
      title: '¡Enlace Copiado!',
      description: 'Tu enlace de referido ha sido copiado al portapapeles.',
    });
  };

  const fullName = `${userProfile.nombre || ''} ${userProfile.apellido || ''}`.trim() || user.email;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Gift className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Refiere y Gana</h1>
          <p className="text-muted-foreground">Comparte CrediSalud y obtén recompensas por cada amigo que se una y complete un plan.</p>
        </div>
      </div>

      <Card className="shadow-lg overflow-hidden">
        <div className="relative h-48 w-full">
            <Image 
                src="/img/services/refer-and-earn-banner.jpg"
                alt="Banner de referidos"
                fill
                style={{ objectFit: 'cover' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                <div className="text-white">
                    <p className="text-lg">Compartido por:</p>
                    <h2 className="text-2xl font-bold">{fullName}</h2>
                </div>
            </div>
        </div>
        <CardHeader>
          <CardTitle>Tu Mensaje para Compartir</CardTitle>
          <CardDescription>
            Usa estos botones para compartir tu enlace de referido único con tus amigos y familiares.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="p-4 border rounded-lg bg-secondary/50">
                <p className="text-secondary-foreground">
                    ¡Únete a Credi-Salud con mi enlace y activa tu financiamiento para el bienestar que mereces!
                </p>
                <a href={referralLink} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold block mt-2 break-all">{referralLink}</a>
            </div>
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-3">
          <Button onClick={handleCopyLink} variant="outline" className="w-full sm:w-auto">
            <Copy className="mr-2 h-4 w-4" />
            Copiar Enlace
          </Button>
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
            <Button className="w-full bg-green-500 hover:bg-green-600 text-white">
                <MessageCircle className="mr-2 h-4 w-4" />
                Compartir en WhatsApp
            </Button>
          </a>
           <a href={telegramLink} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
             <Button className="w-full bg-sky-500 hover:bg-sky-600 text-white">
                <Send className="mr-2 h-4 w-4" />
                Compartir en Telegram
            </Button>
          </a>
        </CardFooter>
      </Card>
    </div>
  );
}

