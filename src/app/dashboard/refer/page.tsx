'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Gift, Share2, Copy, MessageCircle, Send, Mail, Facebook, Twitter } from 'lucide-react';
import Image from 'next/image';

export default function ReferPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  if (!user || !userProfile) {
    return <div>Cargando...</div>;
  }

  const referralCode = userProfile.referralCode || '';
  const referralLink = `https://www.credisaludve.com/?ref=${referralCode}`;
  const shareMessage = `¡Únete a Credi-Salud con mi enlace y activa tu financiamiento para el bienestar que mereces!`;
  
  // Links para compartir
  const whatsappLink = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage + ' ' + referralLink)}`;
  const telegramLink = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareMessage)}`;
  const facebookLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`;
  const twitterLink = `https://twitter.com/intent/tweet?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(shareMessage)}`;
  const mailLink = `mailto:?subject=Invitación a CrediSalud&body=${encodeURIComponent(shareMessage + ' ' + referralLink)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast({
      title: '¡Enlace Copiado!',
      description: 'Tu enlace de referido ha sido copiado al portapapeles.',
    });
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Invitación a Credi-Salud',
          text: shareMessage,
          url: referralLink,
        });
      } catch (error) {
        console.error('Error al compartir:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo abrir el diálogo para compartir.',
        });
      }
    } else {
      // Fallback para navegadores que no soportan la API
      handleCopyLink();
      toast({
        title: '¡Enlace Copiado!',
        description: 'Usa este enlace para compartir en tus apps.',
      });
    }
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
                src="https://picsum.photos/seed/finance-people/1200/400"
                alt="Personas felices usando un servicio financiero de salud"
                data-ai-hint="happy people credit"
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
        <CardFooter className="flex flex-wrap gap-3">
          <Button onClick={handleCopyLink} variant="outline">
            <Copy className="mr-2 h-4 w-4" />
            Copiar
          </Button>
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
            <Button className="bg-green-500 hover:bg-green-600 text-white">
                <MessageCircle className="mr-2 h-4 w-4" />
                WhatsApp
            </Button>
          </a>
           <a href={telegramLink} target="_blank" rel="noopener noreferrer">
             <Button className="bg-sky-500 hover:bg-sky-600 text-white">
                <Send className="mr-2 h-4 w-4" />
                Telegram
            </Button>
          </a>
           <a href={facebookLink} target="_blank" rel="noopener noreferrer">
             <Button className="bg-blue-800 hover:bg-blue-900 text-white">
                <Facebook className="mr-2 h-4 w-4" />
                Facebook
            </Button>
          </a>
          <a href={twitterLink} target="_blank" rel="noopener noreferrer">
             <Button className="bg-gray-800 hover:bg-black text-white">
                <Twitter className="mr-2 h-4 w-4" />
                Twitter
            </Button>
          </a>
          <a href={mailLink} target="_blank" rel="noopener noreferrer">
             <Button variant="secondary">
                <Mail className="mr-2 h-4 w-4" />
                Email
            </Button>
          </a>
           <Button onClick={handleNativeShare} variant="default">
            <Share2 className="mr-2 h-4 w-4" />
            Más Opciones
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
