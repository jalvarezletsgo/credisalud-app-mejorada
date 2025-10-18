'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Gift, Share2, Copy, MessageCircle, Send, Mail } from 'lucide-react';
import Image from 'next/image';
import { FaFacebook, FaTwitter, FaWhatsapp, FaTelegram, FaInstagram, FaTiktok } from 'react-icons/fa6';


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
  const instagramLink = `https://www.instagram.com`; // Instagram no permite compartir enlaces con texto predefinido.
  const tiktokLink = `https://www.tiktok.com`; // TikTok tampoco tiene una URL de compartición web directa.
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

  const socialButtons = [
    { name: 'WhatsApp', icon: <FaWhatsapp />, link: whatsappLink, className: 'bg-green-500 hover:bg-green-600' },
    { name: 'Instagram', icon: <FaInstagram />, link: instagramLink, className: 'bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 hover:opacity-90' },
    { name: 'TikTok', icon: <FaTiktok />, link: tiktokLink, className: 'bg-black hover:bg-gray-800' },
    { name: 'Facebook', icon: <FaFacebook />, link: facebookLink, className: 'bg-blue-800 hover:bg-blue-900' },
    { name: 'Telegram', icon: <FaTelegram />, link: telegramLink, className: 'bg-sky-500 hover:bg-sky-600' },
    { name: 'Twitter', icon: <FaTwitter />, link: twitterLink, className: 'bg-gray-800 hover:bg-black' },
    { name: 'Email', icon: <Mail className="h-4 w-4" />, link: mailLink, className: 'bg-gray-500 hover:bg-gray-600' }
  ];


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
        <div className="relative h-56 w-full">
            <Image 
                src="https://picsum.photos/seed/people-smiling/1200/400"
                alt="Un grupo de personas unidas sonriendo"
                data-ai-hint="smiling people"
                fill
                style={{ objectFit: 'cover' }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-6 text-white">
                <h2 className="text-3xl font-bold">Tu comunidad es tu mayor activo: Refiere, Gana y Crece.</h2>
                <p className="mt-2 max-w-2xl text-white/90">Invita amigos a CrediSalud. Aumentarás tu CrediPulso con cada referido exitoso y generarás ingresos pasivos.</p>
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
                    {shareMessage}
                </p>
                <a href={referralLink} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold block mt-2 break-all">{referralLink}</a>
            </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 items-start">
            <div className="flex flex-wrap gap-3">
              {socialButtons.map(social => (
                <a href={social.link} target="_blank" rel="noopener noreferrer" key={social.name}>
                  <Button className={`${social.className} text-white`}>
                    <span className="mr-2 h-4 w-4">{social.icon}</span>
                    {social.name}
                  </Button>
                </a>
              ))}
            </div>
             <div className="flex flex-wrap gap-3">
                <Button onClick={handleCopyLink} variant="outline">
                    <Copy className="mr-2 h-4 w-4" />
                    Copiar Enlace
                </Button>
                 <Button onClick={handleNativeShare} variant="default">
                    <Share2 className="mr-2 h-4 w-4" />
                    Más Opciones
                </Button>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}
