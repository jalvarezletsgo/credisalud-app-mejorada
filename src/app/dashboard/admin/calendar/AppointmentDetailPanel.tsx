'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Event as BigCalendarEvent } from 'react-big-calendar';
import { Timestamp, doc, getDoc, addDoc, collection, updateDoc, deleteDoc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail, sendFeedbackRequestEmail } from '../user-management/actions';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Pencil, Save, Trash2, RefreshCw, Briefcase, Hash, Copy, FileText, DollarSign, Mail, MapPin, Star, Phone, Instagram, AtSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { FaTiktok } from 'react-icons/fa6';


interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { type: 'firestore' };
}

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

export const AppointmentDetailPanel = ({ event, onClose }: { event: CalendarEvent | null, onClose: () => void }) => {
    const router = useRouter();
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [editableResource, setEditableResource] = useState(event?.resource);
    const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
    const [doctorProfile, setDoctorProfile] = useState<UserProfile | null>(null);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [isSendingFeedback, setIsSendingFeedback] = useState(false);

    useEffect(() => {
        const resource = event?.resource;
        setEditableResource(resource);
        setIsEditing(false);

        const fetchExtraData = async () => {
            if (resource) {
                if (resource.patientUid) {
                    const profileRef = doc(db, 'profiles', resource.patientUid);
                    const profileSnap = await getDoc(profileRef);
                    setPatientProfile(profileSnap.exists() ? profileSnap.data() as UserProfile : null);
                }
                if (resource.doctorId) {
                    const doctorRef = doc(db, 'profiles', resource.doctorId);
                    const doctorSnap = await getDoc(doctorRef);
                    setDoctorProfile(doctorSnap.exists() ? doctorSnap.data() as UserProfile : null);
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
        const result = await syncGoogleCalendarEvent({ ...resource, clinicAddress: doctorProfile?.doctorInfo?.clinicAddress } as any);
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
            clinicAddress: doctorProfile?.doctorInfo?.clinicAddress,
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
                patientName: resource.patientName,
                specialty: resource.specialty,
            };
            const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);
            toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
        }
    };

    const handleUpdateAppointment = async () => {
        if (!editableResource?.id) return;
        const appointmentRef = doc(db, 'appointments', editableResource.id);
        try {
            await updateDoc(appointmentRef, {
                patientName: editableResource.patientName,
                doctorName: editableResource.doctorName,
                specialty: editableResource.specialty
            });
            toast({ title: "Cita Actualizada" });
            setIsEditing(false);
            onClose();
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo actualizar la cita." });
        }
    };

    const handleDeleteAppointment = async () => {
        if (!resource.id) return;
        try {
            await deleteDoc(doc(db, 'appointments', resource.id));
            toast({ title: "Cita Eliminada" });
            onClose();
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar la cita." });
        }
    };
    
    const handleProcessPayment = async (paymentDetails: any) => {
        if (!resource?.id || !resource.patientUid) return;
        const appointmentRef = doc(db, 'appointments', resource.id);
        const profileRef = doc(db, 'profiles', resource.patientUid);
        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) throw new Error("Perfil del paciente no encontrado.");
                const currentPulse = (profileDoc.data().crediPulse || 0);
                transaction.update(appointmentRef, { status: 'completada', ...paymentDetails, paidAt: Timestamp.now() });
                transaction.update(profileRef, { crediPulse: currentPulse + 15 });
            });
            toast({ title: "Pago Procesado" });
            setIsProcessingPayment(false);
            onClose();
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error en la transacción", description: error.message });
            setIsProcessingPayment(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableResource(prev => prev ? { ...prev, [name]: value } : prev);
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
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex flex-col">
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

            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                 <div className="space-y-1">
                    <Label>Paciente</Label>
                    <p className="text-muted-foreground">{patientFullName || 'Cargando...'}</p>
                </div>

                <div className="border-t pt-4 mt-4 space-y-4">
                    <h3 className="text-lg font-semibold">Contacto del Paciente</h3>
                    <div className="flex items-center text-muted-foreground">
                        <Mail className="h-4 w-4 mr-2"/>
                        <p>{patientProfile?.email || 'No disponible'}</p>
                    </div>
                     <div className="flex items-center text-muted-foreground">
                        <Phone className="h-4 w-4 mr-2"/>
                        <p>{patientProfile?.telefono || 'No disponible'}</p>
                    </div>
                </div>

                <div className="border-t pt-4 mt-4 space-y-4">
                     <h3 className="text-lg font-semibold">Detalles del Doctor</h3>
                    <p className="text-muted-foreground">{resource.doctorName}</p>
                    <div className="flex items-center text-muted-foreground">
                        <AtSign className="h-4 w-4 mr-2"/>
                        <p>{doctorProfile?.doctorInfo?.personalEmail || 'No disponible'}</p>
                    </div>
                    <div className="flex items-center text-muted-foreground">
                        <Phone className="h-4 w-4 mr-2"/>
                        <p>{doctorProfile?.doctorInfo?.whatsappNumber || 'No disponible'}</p>
                    </div>
                    <div className="flex items-center gap-4 text-muted-foreground">
                        <a href={doctorProfile?.doctorInfo?.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><Instagram className="h-4 w-4"/> Instagram</a>
                        <a href={doctorProfile?.doctorInfo?.tiktokUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary"><FaTiktok className="h-4 w-4"/> TikTok</a>
                    </div>
                </div>
                 
                <div className="border-t pt-4 mt-4 space-y-4">
                    <h3 className="text-lg font-semibold">Detalles de la Cita</h3>
                    <div className="space-y-1">
                        <Label>Especialidad</Label>
                        <p className="text-muted-foreground">{resource.specialty || 'No especificada'}</p>
                    </div>
                    <div className="space-y-1">
                        <Label>Estado</Label>
                        <p className="text-muted-foreground capitalize">{translatedStatus}</p>
                    </div>
                    <div className="space-y-1">
                        <Label>Fecha</Label>
                        <p className="text-muted-foreground">{isValid(startDate) ? format(startDate, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                        <Label>Tipo de Consulta</Label>
                        <div className="flex items-center text-muted-foreground"><Briefcase className="h-4 w-4 mr-2"/><p className="capitalize">{resource.consultationType || 'No especificado'}</p></div>
                    </div>
                    <div className="space-y-1">
                        <Label>Ubicación</Label>
                        <div className="flex items-center text-muted-foreground"><MapPin className="h-4 w-4 mr-2"/><p>{resource.clinicAddress || 'No especificada'}</p></div>
                    </div>
                </div>
                
                 <div className="border-t pt-4 mt-4 space-y-2">
                    <Label>ID de Cita</Label>
                    <div className="flex items-center text-muted-foreground"><Hash className="h-4 w-4 mr-2"/><p className="font-mono text-xs">{resource.id}</p></div>
                </div>
                <div className="space-y-1">
                    <Label>ADN Cliente (Referido)</Label>
                    <div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary">
                        <p className="font-mono text-sm font-bold text-primary tracking-widest">{patientProfile?.referralCode || 'Cargando...'}</p>
                        <Button variant="ghost" size="icon" onClick={() => handleCopyCode(patientProfile?.referralCode)}><Copy className="h-4 w-4" /></Button>
                    </div>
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
        {isProcessingPayment && resource && (
            <ProcessPaymentForm 
                appointment={resource}
                onConfirm={handleProcessPayment}
                onClose={() => setIsProcessingPayment(false)}
            />
        )}
        </>
    );
};
