'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, query, Timestamp, getDocs, doc, getDoc, updateDoc, deleteDoc, runTransaction, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail, sendFeedbackRequestEmail } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2, Pencil, Save, Trash2, RefreshCw, Briefcase, Hash, Copy, FileText, DollarSign, Mail, Star, Phone, AtSign, Instagram, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaTiktok } from 'react-icons/fa6';


const locales = { 'es': es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 1 }), getDay, locales });

interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { type: 'firestore' };
}

const getStatusColor = (status: string | undefined) => {
  if (!status) return '#6b7280';
  switch (status) {
    case 'confirmada': return '#10b981';
    case 'clinic_payment_pending': return '#f97316';
    case 'cancelada': return '#ef4444';
    case 'completada': return '#8b5cf6';
    default: return '#6b7280'; // 'programada' y otros
  }
};

const statusTranslations: { [key: string]: string } = {
  programada: 'Programada',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  completada: 'Completada',
  clinic_payment_pending: 'Pendiente de Pago en Clínica',
};


const ProcessPaymentForm = ({ appointment, onConfirm, onClose }: { appointment: FirestoreAppointment, onConfirm: (details: any) => void, onClose: () => void }) => {
    const [paymentMethod, setPaymentMethod] = useState<'cash_usd' | 'cash_ves'>('cash_usd');
    const [exchangeRate, setExchangeRate] = useState<string>('');
    const [notes, setNotes] = useState<string>('');

    const handleSubmit = () => {
        if (paymentMethod === 'cash_ves' && (!exchangeRate || parseFloat(exchangeRate) <= 0)) {
            alert('Por favor, introduce una tasa de cambio válida.');
            return;
        }
        onConfirm({
            paymentMethod,
            exchangeRate: paymentMethod === 'cash_ves' ? parseFloat(exchangeRate) : null,
            notes,
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Procesar Pago en Clínica</DialogTitle>
                    <DialogDescription>
                        Confirma los detalles del pago recibido para la cita de <strong>{appointment.patientName}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="p-4 rounded-lg bg-secondary text-center">
                        <Label>Monto Total de la Consulta</Label>
                        <p className="text-3xl font-bold text-primary">${(appointment.consultationPrice || 0).toFixed(2)}</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payment-method">Método de Pago</Label>
                        <Select value={paymentMethod} onValueChange={(value: 'cash_usd' | 'cash_ves') => setPaymentMethod(value)}>
                            <SelectTrigger id="payment-method">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cash_usd">Efectivo (USD)</SelectItem>
                                <SelectItem value="cash_ves">Efectivo (Bolívares)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    {paymentMethod === 'cash_ves' && (
                        <div className="space-y-2">
                            <Label htmlFor="exchange-rate">Tasa de Cambio (Bs. por USD)</Label>
                            <Input 
                                id="exchange-rate" 
                                type="number" 
                                placeholder="Ej: 36.50" 
                                value={exchangeRate}
                                onChange={(e) => setExchangeRate(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="payment-notes">Notas o Referencia (Opcional)</Label>
                        <Input 
                            id="payment-notes" 
                            placeholder="Ej: Pago parcial, billete de..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleSubmit}>Confirmar Pago</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


// Se exporta para poder usarlo en otras páginas como /dashboard/operations-center
export const AppointmentDetailPanel = ({ event, onClose }: { event: CalendarEvent | null, onClose: () => void }) => {
    const router = useRouter();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [editableResource, setEditableResource] = useState(event?.resource);
    const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [isSendingFeedback, setIsSendingFeedback] = useState(false);

    // NUEVO: Estado unificado para el doctor
    const [doctorProfile, setDoctorProfile] = useState<UserProfile | null>(null);
    const [doctorAddress, setDoctorAddress] = useState<string | null>('Cargando dirección...');

    useEffect(() => {
        setEditableResource(event?.resource);
        setIsEditing(false);
        setDoctorAddress(null); // Resetear al cambiar de evento

        const fetchExtraData = async () => {
            if (event?.resource) {
                const resource = event.resource;
                
                // Cargar perfil de paciente
                if (resource.patientUid) {
                    const profileSnap = await getDoc(doc(db, 'profiles', resource.patientUid));
                    setPatientProfile(profileSnap.exists() ? profileSnap.data() as UserProfile : null);
                }

                // Cargar perfil y dirección del doctor
                if (resource.clinicAddress) {
                    setDoctorAddress(resource.clinicAddress);
                } else if (resource.doctorId) {
                    const doctorSnap = await getDoc(doc(db, 'profiles', resource.doctorId));
                    if (doctorSnap.exists()) {
                        const docData = doctorSnap.data() as UserProfile;
                        setDoctorProfile(docData);
                        setDoctorAddress(docData.doctorInfo?.clinicAddress || 'No especificada');
                    } else {
                        setDoctorAddress('No especificada');
                    }
                } else {
                    setDoctorAddress('No especificada');
                }
            }
        };

        fetchExtraData();
    }, [event]);

    if (!event || !editableResource) {
        return null;
    }
    
    const resource = editableResource;

    const handleSyncCalendar = async () => {
        if (!resource?.id || !event?.start) {
            toast({ variant: 'destructive', title: "Datos incompletos", description: "No se puede sincronizar sin un ID de cita y una fecha." });
            return;
        }

        setIsSyncing(true);
        const result = await syncGoogleCalendarEvent({
             ...resource, 
             appointmentDate: event.start, 
             clinicAddress: doctorAddress 
        } as any);

        if (result.success) {
            toast({ title: "Sincronización Exitosa", description: "La cita ha sido actualizada en Google Calendar." });
            onClose();
        } else {
            toast({ variant: 'destructive', title: "Error de Sincronización", description: result.error || "Ocurrió un error." });
        }
        setIsSyncing(false);
    };
    
    const handleSendReminder = async () => {
        if (!resource?.patientEmail || !event?.start) {
            toast({ variant: 'destructive', title: "Datos incompletos" });
            return;
        }
        setIsSendingReminder(true);
        const result = await sendAppointmentConfirmationEmail({
            patientEmail: resource.patientEmail,
            patientName: resource.patientName,
            doctorName: resource.doctorName,
            specialty: resource.specialty,
            appointmentDate: event.start,
            consultationType: resource.consultationType,
            clinicAddress: doctorAddress,
        });
        if (result.success) {
            toast({ title: "Recordatorio Enviado" });
        } else {
            toast({ variant: 'destructive', title: "Error al Enviar", description: result.error });
        }
        setIsSendingReminder(false);
    };

    const handleSendFeedbackEmail = async () => {
        if (!resource.id || !resource.patientEmail || !resource.patientUid) {
            toast({ variant: 'destructive', title: "Datos incompletos" });
            return;
        }
        setIsSendingFeedback(true);
        const result = await sendFeedbackRequestEmail({
            appointmentId: resource.id,
            patientId: resource.patientUid,
            patientEmail: resource.patientEmail,
            patientName: resource.patientName,
            doctorName: resource.doctorName,
        });

        if (result.success) {
            toast({ title: "Solicitud de Valoración Enviada" });
        } else {
            toast({ variant: 'destructive', title: "Error al Enviar", description: result.error });
        }
        setIsSendingFeedback(false);
    };

    const handleCreateProposal = async () => {
        if (!resource.id) {
             toast({ variant: 'destructive', title: "Error", description: "Esta cita no tiene un ID válido para crear una propuesta." });
             return;
        }
        try {
            const proposalData: { [key: string]: any } = {
                appointmentId: resource.id,
                patientUid: resource.patientUid,
                doctorName: resource.doctorName,
                status: 'draft',
                createdAt: Timestamp.now(),
            };

            if (resource.patientName) proposalData.patientName = resource.patientName;
            if (resource.specialty) proposalData.specialty = resource.specialty;
            
            const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);

            toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            console.error("Error al crear la propuesta:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
        }
    };
    
    const handleUpdateAppointment = async () => {
        if (!editableResource || !editableResource.id) return;
        const appointmentRef = doc(db, 'appointments', editableResource.id);
        try {
            await updateDoc(appointmentRef, {
                patientName: editableResource.patientName,
                doctorName: editableResource.doctorName,
                specialty: editableResource.specialty
            });
            toast({ title: "Cita Actualizada", description: "Los detalles de la cita se han guardado." });
            setIsEditing(false);
            onClose();
        } catch (error) {
            console.error("Error al actualizar la cita:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo actualizar la cita." });
        }
    };

    const handleDeleteAppointment = async () => {
        if (!resource.id) return;
        try {
            await deleteDoc(doc(db, 'appointments', resource.id));
            toast({ title: "Cita Eliminada", description: "La cita ha sido eliminada permanentemente." });
            onClose();
        } catch (error) {
            console.error("Error al eliminar la cita:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar la cita." });
        }
    };

    const handleProcessPayment = async (paymentDetails: any) => {
        if (!resource || !resource.id || !resource.patientUid) {
            toast({ variant: 'destructive', title: "Error", description: "Faltan datos para registrar el pago." });
            return;
        }

        const appointmentRef = doc(db, 'appointments', resource.id);
        const profileRef = doc(db, 'profiles', resource.patientUid);

        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) {
                    throw new Error("El perfil del paciente no fue encontrado.");
                }
                const profileData = profileDoc.data();
                const currentPulse = (profileData.crediPulse || 0) as number;
                
                transaction.update(appointmentRef, { 
                    status: 'completada',
                    paymentMethod: paymentDetails.paymentMethod,
                    exchangeRate: paymentDetails.exchangeRate,
                    paymentNotes: paymentDetails.notes,
                    paidAt: Timestamp.now(),
                });
                transaction.update(profileRef, { crediPulse: currentPulse + 15 });
            });

            toast({ title: "Pago Procesado", description: "La cita se marcó como completada y la información de pago fue guardada." });
            setIsProcessingPayment(false);
            onClose();
        } catch (error: any) {
            console.error("Error al procesar el pago:", error);
            toast({ variant: 'destructive', title: "Error en la transacción", description: error.message || "No se pudo registrar el pago." });
            setIsProcessingPayment(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableResource(prev => {
            if (!prev) return prev;
            return { ...prev, [name]: value };
        });
    };
    
    const handleCopyCode = (code: string | undefined) => {
        if (code) {
          navigator.clipboard.writeText(code);
          toast({title: '¡Copiado!', description: 'El código de referido ha sido copiado.'});
        }
    };

    const patientFullName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : resource.patientName;
    const translatedStatus = statusTranslations[resource.status] || resource.status;
    const startDate = resource.appointmentDate instanceof Timestamp ? resource.appointmentDate.toDate() : new Date(0);

    return (
        <>
        <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white shadow-xl z-50 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Detalles de la Cita</h2>
                {!isEditing ? (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Editar
                    </Button>
                ) : (
                     <Button variant="default" size="sm" onClick={handleUpdateAppointment}>
                        <Save className="h-4 w-4 mr-2" />
                        Guardar Cambios
                    </Button>
                )}
            </div>

            <div className="flex-grow space-y-6 overflow-y-auto pr-2">
                
                {/* --- SECCIÓN DATOS DE LA CITA --- */}
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                        <div><Label>Especialidad</Label><p className="font-semibold text-muted-foreground">{resource.specialty || 'No especificada'}</p></div>
                        <div><Label>Estado</Label><p className="font-semibold text-muted-foreground capitalize">{translatedStatus}</p></div>
                        <div><Label>Fecha</Label><p className="font-semibold text-muted-foreground">{isValid(startDate) ? format(startDate, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p></div>
                        <div><Label>Tipo de Consulta</Label><div className="flex items-center font-semibold text-muted-foreground"><Briefcase className="h-4 w-4 mr-2"/><p className="capitalize">{resource.consultationType || 'No especificado'}</p></div></div>
                    </div>
                     <div className="space-y-1">
                        <Label>Ubicación</Label>
                        <div className="flex items-center font-semibold text-muted-foreground"><MapPin className="h-4 w-4 mr-2"/><p>{doctorAddress || 'No especificada'}</p></div>
                    </div>
                </div>

                {/* --- SECCIÓN DATOS DEL PACIENTE --- */}
                <div className="border-t pt-4 space-y-4">
                    <h3 className="text-lg font-semibold">Información del Paciente</h3>
                     <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                        <div><Label>Nombre</Label><p className="font-semibold text-muted-foreground">{patientFullName || 'Cargando...'}</p></div>
                        <div><Label>Email</Label><div className="flex items-center font-semibold text-muted-foreground"><Mail className="h-4 w-4 mr-2"/><p>{patientProfile?.email || 'No disponible'}</p></div></div>
                        <div><Label>Teléfono</Label><div className="flex items-center font-semibold text-muted-foreground"><Phone className="h-4 w-4 mr-2"/><p>{patientProfile?.telefono || 'No disponible'}</p></div></div>
                        <div>
                            <Label>ADN Cliente (Referido)</Label>
                            <div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary mt-1">
                                <p className="font-mono text-sm font-bold text-primary tracking-widest">{patientProfile?.referralCode || 'N/A'}</p>
                                <Button variant="ghost" size="icon" onClick={() => handleCopyCode(patientProfile?.referralCode)}><Copy className="h-4 w-4" /></Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- SECCIÓN DATOS DEL DOCTOR --- */}
                <div className="border-t pt-4 space-y-4">
                     <h3 className="text-lg font-semibold">Información del Doctor</h3>
                     <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                        <div><Label>Nombre</Label><p className="font-semibold text-muted-foreground">{resource.doctorName}</p></div>
                     </div>
                </div>

                 <div className="border-t pt-4 space-y-2">
                    <Label>ID de Cita (Uso Interno)</Label>
                    <div className="flex items-center text-muted-foreground"><Hash className="h-4 w-4 mr-2"/><p className="font-mono text-xs">{resource.id}</p></div>
                </div>

                {(resource.attended !== undefined || resource.doctorRating !== undefined) && (
                    <div className="space-y-2 border-t pt-4">
                        <Label>Feedback del Paciente</Label>
                        {resource.attended !== undefined && (<p className="text-sm text-muted-foreground">Asistencia: <span className="font-semibold">{resource.attended ? 'Sí' : 'No'}</span></p>)}
                        {resource.doctorRating !== undefined && (
                            <div className="flex items-center">
                                <p className="text-sm text-muted-foreground mr-2">Valoración:</p>
                                <div className="flex items-center">
                                    {[1, 2, 3, 4, 5].map((star) => (<Star key={star} className={`h-5 w-5 ${star <= (resource.doctorRating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex-shrink-0 space-y-2 mt-6 border-t pt-6">
                <div className="grid grid-cols-2 gap-2">
                     <Button className="w-full bg-green-600 hover:bg-green-700" disabled={isEditing} onClick={() => setIsProcessingPayment(true)}>
                        <DollarSign className="h-4 w-4 mr-2" /> Procesar Pago
                    </Button>
                     <Button className="w-full" variant="outline" onClick={handleSendFeedbackEmail} disabled={isEditing || isSendingFeedback}>
                        <Star className={`h-4 w-4 mr-2 ${isSendingFeedback ? 'animate-spin' : ''}`} />
                        {isSendingFeedback ? 'Enviando...' : 'Enviar Valoración'}
                    </Button>
                     <Button className="w-full" onClick={handleCreateProposal} disabled={isEditing}>
                        <FileText className="h-4 w-4 mr-2" /> Agregar Presupuesto
                    </Button>
                    <Button className="w-full" variant="outline" onClick={handleSendReminder} disabled={isEditing || isSendingReminder}>
                        <Mail className={`h-4 w-4 mr-2 ${isSendingReminder ? 'animate-spin' : ''}`} />
                        {isSendingReminder ? 'Enviando...' : 'Recordar Cita'}
                    </Button>
                </div>
                 <Button className="w-full" onClick={handleSyncCalendar} disabled={isEditing || isSyncing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Sincronizando...' : (resource.googleEventId ? 'Refrescar en Google' : 'Crear en Google')}
                </Button>
                
                <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="w-full" onClick={() => { setIsEditing(false); onClose(); }}>
                        {isEditing ? 'Cancelar Edición' : 'Cerrar'}
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                             <Button variant="destructive" className="w-full" disabled={isEditing}>
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar Cita
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                <AlertDialogDescription>Esta acción es permanente. La cita se eliminará de la base de datos.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">Sí, eliminar</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
        {isProcessingPayment && (
            <ProcessPaymentForm 
                appointment={resource}
                onConfirm={handleProcessPayment}
                onClose={() => setIsProcessingPayment(false)}
            />
        )}
        </>
    );
};

export default function GlobalCalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'appointments'));

    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
        let processingErrorOccurred = false;
        
        const profilesMap = new Map<string, UserProfile>();
        try {
            const profilesSnapshot = await getDocs(collection(db, 'profiles'));
            profilesSnapshot.forEach(doc => {
                profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
            });
        } catch (profileError) {
            console.error("Error crítico: no se pudieron cargar los perfiles de usuario.", profileError);
            setError("No se pudieron cargar los perfiles de usuario, los nombres pueden no aparecer.");
        }

        const appointmentEvents = appointmentSnapshot.docs.map(doc => {
            const apt = doc.data() as FirestoreAppointment;
            
            if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                console.warn(`Cita con ID ${doc.id} omitida por fecha inválida o ausente.`);
                processingErrorOccurred = true;
                return null;
            }

            const startDate = apt.appointmentDate.toDate();
            if (!isValid(startDate)) {
                console.warn(`Cita con ID ${doc.id} omitida por conversión de fecha inválida.`);
                processingErrorOccurred = true;
                return null;
            }

            let patientName = apt.patientName || '';
            if ((!patientName || patientName === 'Paciente Sin Nombre') && apt.patientUid) {
                const profile = profilesMap.get(apt.patientUid);
                if (profile) {
                    patientName = `${profile.nombre || ''} ${profile.apellido || ''}`.trim();
                }
            }

            if (!patientName) {
                patientName = 'Cita sin nombre';
            }


            return {
                title: patientName,
                start: startDate,
                end: new Date(startDate.getTime() + 45 * 60000), // Duración de 45 min
                resource: { ...apt, id: doc.id, patientName: patientName, type: 'firestore' },
            };
        }).filter((event): event is CalendarEvent => event !== null);
        
        setEvents(appointmentEvents);
        
        if (processingErrorOccurred) {
            setError("Algunas citas no se pudieron cargar debido a datos de fecha incorrectos. Revisa la consola para más detalles.");
        } else {
            setError(null);
        }
        setLoading(false);
    }, (err) => {
        const firestoreError = "No se pudieron cargar las citas: " + (err.message || "Fallo en la conexión.");
        setError(firestoreError);
        toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);
  
  const handleNavigate = useCallback((newDate: Date) => {
      setDate(newDate);
  }, []);
  
  const filteredEvents = useMemo(() => {
    if (!searchTerm) return events;
    return events.filter(event => 
      String(event.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [events, searchTerm]);

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date; action: 'select' | 'click' | 'doubleClick' }) => {
    if (slotInfo.action === 'click' || slotInfo.action === 'select') {
        const formattedDate = format(slotInfo.start, 'yyyy-MM-dd');
        router.push(`/dashboard/admin/appointments/day/${formattedDate}`);
        return;
    }
  }, [router]);


  const eventStyleGetter = (event: CalendarEvent) => {
    const status = event.resource.status;
    return { style: { backgroundColor: getStatusColor(status), borderColor: 'transparent' } };
  };

  return (
    <div className="p-4 md:p-8 bg-white rounded-lg shadow-md h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><CalendarCheck2 /> Calendario Global</h1>
            <p className="text-muted-foreground">Visualiza y gestiona todas las citas de CrediSalud.</p>
        </div>
        <div className="relative">
             {(loading) && <HeartPulse className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground animate-pulse" />}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
            type="search"
            placeholder="Buscar por nombre de paciente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-sm pl-10"
            />
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 text-center text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            <FileWarning className="mx-auto h-8 w-8 text-amber-500" />
            <h3 className="font-bold text-md mt-2">Advertencia de Carga</h3>
            <p className="text-sm mt-1 whitespace-pre-wrap">{error}</p>
        </div>
      )}

      <div className="flex-grow" style={{ minHeight: '80vh' }}>
        <Calendar
          localizer={localizer}
          events={filteredEvents}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          onNavigate={handleNavigate}
          startAccessor="start"
          endAccessor="end"
          culture="es"
          messages={{ allDay: "Todo el día", previous: "Anterior", next: "Siguiente", today: "Hoy", month: "Mes", week: "Semana", day: "Día", agenda: "Agenda" }}
          eventPropGetter={eventStyleGetter}
          defaultView={Views.MONTH}
          date={date}
        />
      </div>
      {selectedEvent && <AppointmentDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}
