'use client'

import { useEffect, useState } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { columns } from './columns';
import { DataTable } from './data-table';
import { HeartPulse, UserPlus, ShieldCheck, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
// import { ensureAdminRole, sendMarketingCampaignEmail } from './actions';
import { ensureAdminRole } from './actions';
import { useToast } from '@/components/ui/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


export default function UserManagementPage() {
  const [data, setData] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFixing, setIsFixing] = useState(false);
  const [isSendingCampaign, setIsSendingCampaign] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  // --- NUEVO: Estados para el diálogo de campaña ---
  const [campaignDialogOpen, setCampaignDialogOpen] = useState(false);
  const [campaignTargetUsers, setCampaignTargetUsers] = useState<UserProfile[]>([]);
  const [campaignImageUrl, setCampaignImageUrl] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'profiles'));
    
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      setLoading(true);
      try {
        const users = snapshot.docs.map(doc => {
            const data = doc.data() as UserProfile;
            return {
              ...data,
              id: doc.id,
              fullName: `${data.nombre || ''} ${data.apellido || ''}`.trim(),
            };
          });
        setData(users);
      } catch (error) {
        console.error("Failed to fetch users, likely a permissions issue.", error);
        toast({ variant: 'destructive', title: 'Error de Permisos', description: 'No se pudieron cargar los usuarios.' });
      }
      setLoading(false);
    }, (error) => {
        console.error("Snapshot error:", error);
        toast({ variant: 'destructive', title: 'Error de Conexión', description: 'No se pudo conectar a la base de datos.' });
    });

    return () => unsubscribe();
  }, [toast]);

  const handleFixPermissions = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Error de Autenticación',
        description: 'No se pudo encontrar un usuario autenticado. Por favor, recarga la página.',
      });
      return;
    }

    setIsFixing(true);
    const result = await ensureAdminRole(user.uid);
    setIsFixing(false);

    if (result.success) {
      toast({
        title: '¡Permisos Corregidos!',
        description: result.message || 'Tu rol de administrador ha sido asignado. La página se actualizará.',
        className: 'bg-green-600 text-white',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error al Corregir Permisos',
        description: result.error || 'Ocurrió un error inesperado al intentar asignar el rol.',
      });
    }
  };

  const openCampaignDialog = (selectedUsers?: UserProfile[]) => {
    const users = selectedUsers && selectedUsers.length > 0 ? selectedUsers : data;
    if (users.length === 0) {
      toast({ variant: 'destructive', title: 'No hay usuarios', description: 'No hay destinatarios para la campaña.' });
      return;
    }
    setCampaignTargetUsers(users);
    setCampaignImageUrl(''); // Resetear la URL
    setCampaignDialogOpen(true);
  };
  
  const handleSendMarketingCampaign = async () => {
    //   if (campaignTargetUsers.length === 0) {
    //       toast({ variant: 'destructive', title: 'No hay usuarios', description: 'No hay usuarios a quienes enviar la campaña.' });
    //       return;
    //   }

    //   setIsSendingCampaign(true);
    //   setCampaignDialogOpen(false); // Cierra el diálogo
    //   toast({ title: 'Iniciando Campaña de Marketing', description: `Se enviarán correos a ${campaignTargetUsers.length} usuario(s). Esto puede tardar.` });

    //   let successCount = 0;
    //   let errorCount = 0;

    //   for (const profile of campaignTargetUsers) {
    //       if (profile.email) {
    //           try {
    //               await sendMarketingCampaignEmail({
    //                   patientEmail: profile.email,
    //                   patientName: profile.nombre || profile.email.split('@')[0],
    //                   imageUrl: campaignImageUrl, // Pasar la URL de la imagen
    //               });
    //               successCount++;
    //           } catch (error) {
    //               console.error(`Failed to send email to ${profile.email}:`, error);
    //               errorCount++;
    //           }
    //       }
    //   }

    //   setIsSendingCampaign(false);
    //   toast({
    //       title: 'Campaña Finalizada',
    //       description: `Se enviaron ${successCount} correos con éxito. Fallaron ${errorCount}.`,
    //       className: 'bg-green-600 text-white',
    //   });
    toast({
        variant: 'destructive',
        title: 'Función Deshabilitada',
        description: 'El envío de campañas de marketing está temporalmente deshabilitado.',
    });
    setCampaignDialogOpen(false);
    return;
  };

  return (
    <div className="container mx-auto py-4 px-0">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div>
            <h1 className="text-2xl md:text-3xl font-bold">Gestión de Usuarios</h1>
            <p className="text-muted-foreground text-sm md:text-base">
                Visualiza, gestiona y contacta a todos los usuarios del sistema.
            </p>
        </div>
        <div className="flex gap-2">
            <Button onClick={handleFixPermissions} disabled={isFixing} size="sm">
                <ShieldCheck className="mr-2 h-4 w-4" />
                {isFixing ? 'Corrigiendo...' : 'Corregir Permisos'}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Añadir Miembro
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Añadir Nuevo Miembro</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta funcionalidad para crear perfiles de persona y corporativos está en desarrollo y se habilitará próximamente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Entendido</AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
      </div>
      
      {loading ? (
          <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground ml-4">Cargando usuarios...</p>
          </div>
      ) : (
        <DataTable 
            columns={columns} 
            data={data}
            onOpenCampaignDialog={openCampaignDialog}
            isSendingCampaign={isSendingCampaign}
        />
      )}

      {/* DIÁLOGO PARA CAMPAÑA DE MARKETING */}
      <AlertDialog open={campaignDialogOpen} onOpenChange={setCampaignDialogOpen}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Preparar Campaña de Marketing</AlertDialogTitle>
                  <AlertDialogDescription>
                      Se enviará un correo a {campaignTargetUsers.length} usuario(s). Pega la URL de la imagen que deseas usar para esta campaña. Si dejas el campo en blanco, se usará la imagen por defecto.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                  <Label htmlFor="image-url">URL de la Imagen de Campaña</Label>
                  <Input 
                      id="image-url"
                      placeholder="https://ejemplo.com/imagen.png"
                      value={campaignImageUrl}
                      onChange={(e) => setCampaignImageUrl(e.target.value)}
                  />
              </div>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleSendMarketingCampaign} disabled={isSendingCampaign}>
                      {isSendingCampaign ? 'Enviando...' : 'Confirmar y Enviar'}
                  </AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
