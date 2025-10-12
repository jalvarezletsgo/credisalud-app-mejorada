'use client';

import { useState, useTransition, useEffect } from 'react';
import { UserProfile } from '@/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateUserRole, updateUserProfile, deleteUser } from './actions';
import { toast, Toaster } from 'react-hot-toast';
import { ArrowRight, UserCheck } from 'lucide-react';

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

interface UserDetailPanelProps { user: UserProfile | null; isOpen: boolean; onClose: () => void; }
const getInitials = (name: string) => {
  const names = name.split(' ');
  return names.length > 1 ? `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase() : name.substring(0, 2).toUpperCase() || 'SB';
};

// --- COMPONENTE PRINCIPAL DEL PANEL ---
export function UserDetailPanel({ user, isOpen, onClose }: UserDetailPanelProps) {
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

  if (!user) return null;

  const initials = getInitials(user.nombre || '');
  
  const handleSave = () => {
     startTransition(() => {
      const profilePromise = updateUserProfile(user.id, { ...editedUser });
      const rolePromise = user.role !== selectedRole ? updateUserRole(user.id, selectedRole) : Promise.resolve({ success: true });
      const promise = Promise.all([profilePromise, rolePromise]).then(([profileResult, roleResult]) => {
        if (!profileResult.success || !roleResult.success) throw new Error(profileResult.error || roleResult.error || 'Error al actualizar');
        setIsEditing(false);
        return 'Usuario actualizado con éxito';
      });
      toast.promise(promise, { loading: 'Guardando...', success: (msg) => msg, error: (err) => err.message });
    });
  };

  const handleImpersonate = () => {
    // Lógica futura para suplantar al usuario
    toast.success(`Iniciando sesión como ${user.nombre}. Serás redirigido...`);
    // Aquí iría la llamada al AuthContext para iniciar la suplantación y la redirección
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
                    <CustomerProgressCard currentUser={user} />
                    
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
                                 <SelectItem value="vendedor">Vendedor</SelectItem>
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
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="plans"><p>Planes y Pagos (próximamente)...</p></TabsContent>
                <TabsContent value="appointments"><p>Citas (próximamente)...</p></TabsContent>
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
