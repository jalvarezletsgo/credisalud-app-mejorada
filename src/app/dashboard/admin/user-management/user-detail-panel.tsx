'use client';

import { useState, useTransition, useEffect } from 'react';
import { UserProfile, Appointment, DoctorInfo } from '@/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetClose } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast'; // Usar react-hot-toast para promesas
import { ArrowRight, UserCheck, Calendar, Clock, Stethoscope, MoreHorizontal, HeartPulse, Copy, UserCog, Briefcase, Power, PowerOff, DollarSign, MapPin } from 'lucide-react';
import { collection, query, where, onSnapshot, orderBy, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getAllSpecialties, Specialty } from '@/features/specialties/services/specialtyService';

const getInitials = (name: string, lastName: string) => {
  if (!name && !lastName) return 'SB';
  const nameInitial = name ? name[0] : '';
  const lastNameInitial = lastName ? lastName[0] : '';
  return `${nameInitial}${lastNameInitial}`.toUpperCase();
};

const WeekdaySelector = ({ selectedDays, onDayToggle, disabled }: { selectedDays: string[], onDayToggle: (day: string) => void, disabled?: boolean }) => {
    const weekdays = [
        { id: 'monday', label: 'L' }, { id: 'tuesday', label: 'M' }, { id: 'wednesday', label: 'X' },
        { id: 'thursday', label: 'J' }, { id: 'friday', label: 'V' }, { id: 'saturday', label: 'S' },
        { id: 'sunday', label: 'D' }
    ];

    return (
        <div className="flex justify-center gap-1">
            {weekdays.map(day => (
                <Button
                    key={day.id}
                    type="button"
                    variant={selectedDays.includes(day.id) ? 'default' : 'outline'}
                    size="icon"
                    className="h-8 w-8 rounded-full"
                    onClick={() => !disabled && onDayToggle(day.id)}
                    disabled={disabled}
                >
                    {day.label}
                </Button>
            ))}
        </div>
    );
};

// --- COMPONENTE PRINCIPAL DEL PANEL ---
export function UserDetailPanel({ user, isOpen, onClose }: { user: UserProfile | null; isOpen: boolean; onClose: () => void; }) {
  const { impersonateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<Partial<UserProfile>>({});
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user) {
      setEditedUser({
          ...user,
          doctorInfo: user.doctorInfo ? { ...user.doctorInfo } : { isActive: false, consultationPrice: 0, consultationStartHour: 8, consultationEndHour: 17, consultationDays: [] }
      });
      setIsEditing(false);
    }
     const fetchSpecialties = async () => {
        const data = await getAllSpecialties();
        setSpecialties(data);
    };
    fetchSpecialties();
  }, [user]);
  
  if (!user) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };

  const handleDoctorInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'number' ? Number(value) : value;
    setEditedUser(prev => ({
        ...prev,
        doctorInfo: { ...prev.doctorInfo, [name]: finalValue }
    }));
  };
  
  const handleSelectChange = (name: string, value: string) => {
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };
  
  const handleDoctorInfoSelectChange = (name: string, value: string) => {
    setEditedUser(prev => ({ ...prev, doctorInfo: { ...prev.doctorInfo, [name]: value } }));
  };

  const handleDoctorInfoSwitchChange = (name: string, checked: boolean) => {
    setEditedUser(prev => ({...prev, doctorInfo: { ...prev.doctorInfo, [name]: checked }}));
  };

   const handleDayToggle = (day: string) => {
    setEditedUser(prev => {
        const currentDays = prev.doctorInfo?.consultationDays || [];
        const newDays = currentDays.includes(day as any)
            ? currentDays.filter(d => d !== day)
            : [...currentDays, day];
        return { ...prev, doctorInfo: { ...prev.doctorInfo, consultationDays: newDays } };
    });
  };

  const handleSave = async () => {
    if (!editedUser.id) return;
    
    startTransition(() => {
      const promise = updateDoc(doc(db, 'profiles', editedUser.id!), {
          ...editedUser,
          // Asegurarse que los números se guardan como números
          "doctorInfo.consultationPrice": Number(editedUser.doctorInfo?.consultationPrice || 0),
          "doctorInfo.consultationStartHour": Number(editedUser.doctorInfo?.consultationStartHour || 8),
          "doctorInfo.consultationEndHour": Number(editedUser.doctorInfo?.consultationEndHour || 17),
          "numberOfChildren": Number(editedUser.numberOfChildren || 0),
      });

      toast.promise(promise, {
        loading: 'Guardando cambios...',
        success: () => {
          setIsEditing(false);
          onClose(); // Cerrar el panel al guardar con éxito
          return 'Perfil actualizado con éxito.';
        },
        error: 'No se pudieron guardar los cambios.',
      });
    });
  };

  const handleImpersonate = () => {
    if (user) {
        toast.success(`Iniciando sesión como ${user.nombre}. Serás redirigido...`);
        impersonateUser(user);
        onClose();
    }
  };

  const initials = getInitials(user.nombre || '', user.apellido || '');
  const isDoctor = editedUser.role === 'doctor';
  const isPatient = editedUser.role === 'patient';
  const isVendor = editedUser.role === 'vendor';


  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full max-w-4xl flex flex-col p-0">
        <SheetHeader className="p-6 border-b">
           <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16 text-xl"><AvatarFallback>{initials}</AvatarFallback></Avatar>
                <div>
                    <SheetTitle className="text-2xl">{user.nombre} {user.apellido}</SheetTitle>
                    <SheetDescription>{user.email}</SheetDescription>
                </div>
            </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* --- SECCIÓN PRINCIPAL --- */}
            <Card>
                <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" name="nombre" value={editedUser.nombre || ''} onChange={handleInputChange} disabled={!isEditing || isPending} /></div>
                        <div className="space-y-1"><Label htmlFor="apellido">Apellido</Label><Input id="apellido" name="apellido" value={editedUser.apellido || ''} onChange={handleInputChange} disabled={!isEditing || isPending}/></div>
                     </div>
                     <div className="space-y-1"><Label htmlFor="role">Rol de Usuario</Label>
                        <Select value={editedUser.role} onValueChange={(value) => handleSelectChange('role', value)} disabled={!isEditing || isPending}>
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
                </CardContent>
            </Card>

            {/* --- SECCIÓN DE PACIENTE O VENDEDOR --- */}
            {(isPatient || isVendor) && (
              <Card>
                <CardHeader>
                  <CardTitle>Datos Personales</CardTitle>
                  <CardDescription>Esta información ayuda a completar el perfil del usuario para una mejor atención.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-1">
                        <Label htmlFor="telefono">Teléfono</Label>
                        <Input id="telefono" name="telefono" value={editedUser.telefono || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                   <div className="space-y-1">
                        <Label htmlFor="edad">Edad (años)</Label>
                        <Input id="edad" name="edad" value={editedUser.edad || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="estatura">Estatura (cm)</Label>
                        <Input id="estatura" name="estatura" value={editedUser.estatura || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="peso">Peso (kg)</Label>
                        <Input id="peso" name="peso" value={editedUser.peso || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                        <Label htmlFor="allergies">Alergias</Label>
                        <Input id="allergies" name="allergies" value={editedUser.allergies || ''} placeholder="Ej: Penicilina, Mariscos..." onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1 md:col-span-2">
                        <Label htmlFor="address">Dirección de Habitación</Label>
                        <Input id="address" name="address" value={editedUser.address || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="city">Ciudad</Label>
                        <Input id="city" name="city" value={editedUser.city || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="country">País</Label>
                        <Input id="country" name="country" value={editedUser.country || ''} onChange={handleInputChange} disabled={!isEditing || isPending} />
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="maritalStatus">Estado Civil</Label>
                        <Select value={editedUser.maritalStatus} onValueChange={(value) => handleSelectChange('maritalStatus', value)} disabled={!isEditing || isPending}>
                            <SelectTrigger><SelectValue placeholder="Selecciona..."/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="soltero">Soltero/a</SelectItem>
                                <SelectItem value="casado">Casado/a</SelectItem>
                                <SelectItem value="divorciado">Divorciado/a</SelectItem>
                                <SelectItem value="viudo">Viudo/a</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor="numberOfChildren">Número de Hijos</Label>
                        <Input type="number" id="numberOfChildren" name="numberOfChildren" value={editedUser.numberOfChildren || 0} onChange={handleInputChange} disabled={!isEditing || isPending} min="0"/>
                    </div>
                </CardContent>
              </Card>
            )}

            {/* --- SECCIÓN DE DOCTOR (CONDICIONAL) --- */}
            {isDoctor && (
                 <Tabs defaultValue="professional" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="professional"><Briefcase className="h-4 w-4 mr-2"/>Info Profesional</TabsTrigger>
                        <TabsTrigger value="schedule"><Calendar className="h-4 w-4 mr-2"/>Agenda</TabsTrigger>
                    </TabsList>
                    <TabsContent value="professional" className="space-y-6 pt-4">
                        <Card><CardHeader><CardTitle>Estado del Doctor</CardTitle></CardHeader>
                            <CardContent className="flex items-center justify-between">
                                <Label htmlFor="isActive" className="flex flex-col space-y-1">
                                    <span>Activo en la Plataforma</span>
                                    <span className="font-normal leading-snug text-muted-foreground">Permite que los pacientes agenden citas con este doctor.</span>
                                </Label>
                                <Switch id="isActive" name="isActive" checked={editedUser.doctorInfo?.isActive} onCheckedChange={(checked) => handleDoctorInfoSwitchChange('isActive', checked)} disabled={!isEditing || isPending} />
                            </CardContent>
                        </Card>
                        <Card><CardHeader><CardTitle>Datos Profesionales</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                               <div className="space-y-1"><Label htmlFor="specialty">Especialidad</Label>
                                    <Select value={editedUser.doctorInfo?.specialty} onValueChange={(value) => handleDoctorInfoSelectChange('specialty', value)} disabled={!isEditing || isPending}>
                                        <SelectTrigger><SelectValue placeholder="Selecciona una especialidad" /></SelectTrigger>
                                        <SelectContent>
                                            {specialties.map(s => <SelectItem key={s.slug} value={s.name}>{s.name}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1"><Label htmlFor="medicalLicense">Licencia Médica</Label><Input id="medicalLicense" name="medicalLicense" value={editedUser.doctorInfo?.medicalLicense || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                <div className="space-y-1"><Label htmlFor="city">Ciudad de Consulta</Label><Input id="city" name="city" value={editedUser.city || ''} onChange={handleInputChange} disabled={!isEditing || isPending}/></div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="schedule" className="space-y-6 pt-4">
                         <Card><CardHeader><CardTitle>Configuración de Consultas</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1"><Label htmlFor="consultationPrice">Precio de Consulta ($)</Label><Input type="number" id="consultationPrice" name="consultationPrice" value={editedUser.doctorInfo?.consultationPrice || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                <div className="grid grid-cols-2 gap-4">
                                   <div className="space-y-1"><Label htmlFor="consultationStartHour">Hora Inicio (24h)</Label><Input type="number" id="consultationStartHour" name="consultationStartHour" value={editedUser.doctorInfo?.consultationStartHour || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                   <div className="space-y-1"><Label htmlFor="consultationEndHour">Hora Fin (24h)</Label><Input type="number" id="consultationEndHour" name="consultationEndHour" value={editedUser.doctorInfo?.consultationEndHour || ''} onChange={handleDoctorInfoChange} disabled={!isEditing || isPending}/></div>
                                </div>
                                <div className="space-y-2"><Label>Días de Consulta</Label><WeekdaySelector selectedDays={editedUser.doctorInfo?.consultationDays || []} onDayToggle={handleDayToggle} disabled={!isEditing || isPending} /></div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            )}

            {/* --- ACCIONES DE ADMIN --- */}
            <Card><CardHeader><CardTitle>Acciones de Administrador</CardTitle></CardHeader>
                <CardContent>
                    <Button className="w-full" onClick={handleImpersonate} disabled={isEditing || isPending}><UserCheck className="mr-2 h-4 w-4" /> Actuar como este Usuario</Button>
                </CardContent>
            </Card>
        </div>

        <SheetFooter className="p-4 bg-background border-t flex justify-between items-center gap-2">
            <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive" disabled={isEditing || isPending}>Eliminar Usuario</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. Esto eliminará permanentemente al
                      usuario y todos sus datos asociados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction>Sí, eliminar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <div className="flex space-x-2">
                {isEditing ? (
                    <>
                        <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isPending}>Cancelar</Button>
                        <Button onClick={handleSave} disabled={isPending}>{isPending ? 'Guardando...' : 'Guardar'}</Button>
                    </>
                ) : ( <Button onClick={() => setIsEditing(true)}>Editar</Button> )}
                <SheetClose asChild><Button variant="secondary">Cerrar</Button></SheetClose>
            </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
