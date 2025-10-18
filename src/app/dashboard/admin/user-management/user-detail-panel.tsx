'use client';

import { useState, useTransition, useEffect } from 'react';
import { UserProfile, Appointment } from '@/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { toast, Toaster } from 'react-hot-toast';
import { ArrowRight, UserCheck, Calendar, Clock, Stethoscope, MoreHorizontal, HeartPulse, Copy } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';


// --- DEFINICIÓN DEL VIAJE DEL CLIENTE ---
const customerJourneySteps = [
  { step: 1, title: "Registro Completado", description: "El usuario se ha registrado exitosamente.", actionText: "Ver Perfil", actionLink: "#" },
  { step: 2, title: "Llenar Perfil", description: "El siguiente paso es que el usuario complete su información personal.", actionText: "Ir a su Perfil", actionLink: "#" },
  { step: 3, title: "Agendar Consulta", description: "El usuario necesita agendar su primera consulta para obtener un presupuesto.", actionText: "Ver Página de Citas", actionLink: "/dashboard/schedule-appointment" },
  { step: 4, title: "Obtener Presupuesto", description: "Pendiente de evaluación por parte del equipo para generar un presupuesto.", actionText: "Revisar Solicitud", actionLink: "#" },
  { step: 5, title: "Propuesta Enviada", description: "Se ha enviado la propuesta económica. Esperando respuesta del cliente.", actionText: "Ver Propuesta", actionLink: "#" },
  { step: 6, title: "Decisión del Cliente", description: "Nosotros debemos aceptar, rechazar o enviar una contrapropuesta según la respuesta.", actionText: "Gestionar Propuesta", actionLink: "#" },
  { step: 7, title: "Formalizar Propuesta", description: "El cliente aceptó. Pendiente de enviar todos los requisitos de formalización.", actionText: "Iniciar Formalización", actionLink: "#" },
  { step: 8, title: "Elaboración del Plan", description: "Se está elaborando el plan de tratamiento/financiero para el cliente.", actionText: "Ver Plan", actionLink: "#" },
];

// --- COMPONENTE PARA LA TARJETA DE PROGRESO ---
const CustomerProgressCard = ({ currentUser }: { currentUser: UserProfile }) => {
  const currentStepNumber = currentUser.progressStep || 1;
  const currentStep = customerJourneySteps.find(s => s.step === currentStepNumber) || customerJourneySteps[0];
  return (
    <div className="p-6 border rounded-lg bg-card">
      <h3 className="font-semibold mb-4">Progreso del Cliente</h3>
      <p className="text-blue-600 font-semibold">Paso {currentStep.step}: {currentStep.title}</p>
      <p className="text-sm text-muted-foreground mt-1 mb-3">{currentStep.description}</p>
      <a href={currentStep.actionLink} className="text-sm text-blue-600 font-semibold flex items-center">
        {currentStep.actionText} <ArrowRight className="ml-1 h-4 w-4" />
      </a>
    </div>
  );
};

// --- NUEVO: COMPONENTE PARA MOSTRAR LA LISTA DE CITAS ---
const UserAppointmentsList = ({ user }: { user: UserProfile }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // CORRECCIÓN: Añadir guarda para prevenir consulta con UID indefinido
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'appointments'),
      where('patientUid', '==', user.uid),
      orderBy('appointmentDate', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const userAppointments = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(userAppointments);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching user appointments: ", error);
      toast.error("No se pudieron cargar las citas.");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]); // Depender de user.uid

  if (loading) {
    return <div className="flex items-center justify-center p-8"><HeartPulse className="h-6 w-6 animate-pulse text-primary" /><p className="ml-2 text-muted-foreground">Cargando citas...</p></div>;
  }
  
  if (appointments.length === 0) {
      return <p className="text-muted-foreground text-center p-8">Este usuario aún no tiene citas agendadas.</p>;
  }

  return (
    <div className="space-y-4">
      {appointments.map(app => {
        // Validación robusta de la fecha
        const date = app.appointmentDate && (app.appointmentDate as Timestamp).toDate ? (app.appointmentDate as Timestamp).toDate() : null;
        
        if (!date) {
            console.warn(`Cita con ID ${app.id} omitida por fecha inválida.`);
            return null; // Omitir renderizado si la fecha es inválida
        }

        const statusClasses = cn('font-medium rounded-full px-2 py-1 text-xs inline-block', {
            'bg-blue-100 text-blue-800': app.status === 'programada',
            'bg-green-100 text-green-800': app.status === 'confirmada' || app.status === 'completada',
            'bg-red-100 text-red-800': app.status === 'cancelada',
            'bg-yellow-100 text-yellow-800': app.status === 'clinic_payment_pending',
        });
        
        return (
            <div key={app.id} className="p-4 border rounded-lg flex items-center justify-between">
                <div className="space-y-1">
                    <p className="font-bold">{app.specialty}</p>
                    <div className="flex items-center text-sm text-muted-foreground gap-4">
                        <span className="flex items-center"><Calendar className="h-4 w-4 mr-1.5" />{format(date, "d MMM yyyy", { locale: es })}</span>
                        <span className="flex items-center"><Clock className="h-4 w-4 mr-1.5" />{format(date, "h:mm a", { locale: es })}</span>
                    </div>
                    <span className={statusClasses}>{app.status}</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/admin/appointments/${app.id}`)}>
                   <MoreHorizontal className="h-4 w-4 mr-2" /> Gestionar
                </Button>
            </div>
        )
      })}
    </div>
  );
};


interface UserDetailPanelProps { user: UserProfile | null; isOpen: boolean; onClose: () => void; }
const getInitials = (name: string, lastName: string) => {
  if (!name && !lastName) return 'SB';
  const nameInitial = name ? name[0] : '';
  const lastNameInitial = lastName ? lastName[0] : '';
  return `${nameInitial}${lastNameInitial}`.toUpperCase();
};

// --- COMPONENTE PRINCIPAL DEL PANEL ---
export function UserDetailPanel({ user, isOpen, onClose }: UserDetailPanelProps) {
  const { impersonateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRole, setSelectedRole] = useState(user?.role || '');
  const [editedUser, setEditedUser] = useState({ nombre: '', apellido: '', telefono: '' });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
      setEditedUser({ nombre: user.nombre || '', apellido: user.apellido || '', telefono: user.telefono || '' });
      setIsEditing(false);
    }
  }, [user]);

  const handleCopyCode = (code: string | undefined) => {
    if (code) {
      navigator.clipboard.writeText(code);
      toast.success('Código de referido copiado al portapapeles.');
    }
  };

  if (!user) return null;

  const initials = getInitials(user.nombre || '', user.apellido || '');
  
  const handleSave = () => {
     startTransition(() => {
      const promise = new Promise((resolve) => setTimeout(() => {
          setIsEditing(false);
          resolve('Usuario actualizado con éxito');
      }, 1000));
      toast.promise(promise, { loading: 'Guardando...', success: (msg) => `${msg}`, error: 'Error al guardar' });
    });
  };

  const handleImpersonate = () => {
    if (user) {
        toast.success(`Iniciando sesión como ${user.nombre}. Serás redirigido...`);
        impersonateUser(user);
        onClose();
    }
  };

  const handleDelete = () => { /* ... */ };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setEditedUser(prev => ({ ...prev, [e.target.name]: e.target.value }));

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <Toaster position="top-center" />
      <SheetContent className="sm:max-w-[800px] p-0 flex flex-col">
        <SheetHeader className="p-6">
           <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16 text-xl"><AvatarFallback>{initials}</AvatarFallback></Avatar>
                <div>
                    <SheetTitle className="text-2xl">{user.nombre} {user.apellido}</SheetTitle>
                    <SheetDescription>{user.email}</SheetDescription>
                </div>
            </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 border-y">
            <Tabs defaultValue="profile">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="profile">Perfil y Rol</TabsTrigger>
                    <TabsTrigger value="plans">Planes y Pagos</TabsTrigger>
                    <TabsTrigger value="appointments">Citas</TabsTrigger>
                </TabsList>
                
                <TabsContent value="profile" className="mt-6 space-y-6">
                    {user.role === 'patient' && <CustomerProgressCard currentUser={user} />}
                    
                     <div className="p-6 border rounded-lg space-y-4">
                        <h3 className="font-semibold">Acciones de Administrador</h3>
                        <Button className="w-full" onClick={handleImpersonate}>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Actuar como este Usuario
                        </Button>
                        <p className="text-xs text-muted-foreground text-center">Serás redirigido al panel del cliente para gestionar su cuenta.</p>
                    </div>
                    
                    <div className="p-6 border rounded-lg">
                        <h3 className="font-semibold mb-4">Gestión de Rol</h3>
                        <Select value={selectedRole} onValueChange={setSelectedRole} disabled={!isEditing || isPending}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                 <SelectItem value="superadmin">Super Admin</SelectItem>
                                 <SelectItem value="admin">Admin</SelectItem>
                                 <SelectItem value="patient">Paciente</SelectItem>
                                 <SelectItem value="vendor">Vendedor</SelectItem>
                                 <SelectItem value="doctor">Doctor</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="p-6 border rounded-lg">
                        <h3 className="font-semibold mb-4">Datos Personales</h3>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1"><Label htmlFor="nombre">Nombre</Label>{isEditing ? <Input id="nombre" name="nombre" value={editedUser.nombre} onChange={handleInputChange} disabled={isPending} /> : <p className="text-sm text-muted-foreground">{user.nombre}</p>}</div>
                           <div className="space-y-1"><Label htmlFor="apellido">Apellido</Label>{isEditing ? <Input id="apellido" name="apellido" value={editedUser.apellido} onChange={handleInputChange} disabled={isPending} /> : <p className="text-sm text-muted-foreground">{user.apellido}</p>}</div>
                           <div className="space-y-1"><Label htmlFor="telefono">Teléfono</Label>{isEditing ? <Input id="telefono" name="telefono" value={editedUser.telefono} onChange={handleInputChange} disabled={isPending} /> : <p className="text-sm text-muted-foreground">{user.telefono}</p>}</div>
                           <div className="space-y-1"><Label>Correo Electrónico</Label><p className="text-sm text-muted-foreground">{user.email}</p></div>
                           {/* --- INICIO: Mostrar Código de Referido --- */}
                           <div className="space-y-1 col-span-2">
                             <Label>Código de Referido (ADN)</Label>
                             <div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary">
                                <p className="font-mono text-sm font-bold text-primary tracking-widest">{user.referralCode || 'N/A'}</p>
                                <Button variant="ghost" size="icon" onClick={() => handleCopyCode(user.referralCode)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                             </div>
                           </div>
                           {/* --- FIN: Mostrar Código de Referido --- */}
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="plans"><p>Planes y Pagos (próximamente)...</p></TabsContent>
                <TabsContent value="appointments" className="mt-6">
                  {isOpen && user && <UserAppointmentsList user={user} />}
                </TabsContent>
            </Tabs>
        </div>

        <SheetFooter className="p-6 bg-background border-t flex justify-between items-center">
            <div>
                <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="destructive">Eliminar Usuario</Button></AlertDialogTrigger>
                    <AlertDialogContent>{/* ... Delete Dialog Content ... */}</AlertDialogContent>
                </AlertDialog>
            </div>
            <div className="flex space-x-2">
                {isEditing ? (
                    <>
                        <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isPending}>Cancelar</Button>
                        <Button onClick={handleSave} disabled={isPending}>{isPending ? 'Guardando...' : 'Guardar'}</Button>
                    </>
                ) : (
                    <Button onClick={() => setIsEditing(true)}>Editar</Button>
                )}
                <SheetClose asChild><Button variant="outline">Cerrar</Button></SheetClose>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
