'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Event as BigCalendarEvent } from 'react-big-calendar';
import { Timestamp, getDoc, doc, updateDoc, deleteDoc, runTransaction, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
// import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail, sendFeedbackRequestEmail } from '../user-management/actions';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail } from '../user-management/actions';


import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Pencil, Save, Trash2, RefreshCw, Briefcase, Hash, Copy, FileText, DollarSign, Mail, Star, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Componente para mostrar las estrellas de valoración
const StarRating = ({ rating }: { rating: number }) => {
    return (
        <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-5 w-5 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
            ))}
        </div>
    );
};

export interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { type: 'firestore' };
}

const paymentMethods = {
  'pago_movil_bs': 'Pago Móvil (Bs)',
  'cash_usd': 'Efectivo ($)',
  'cash_bs': 'Efectivo (Bs)',
  'zelle': 'Zelle',
  'usdt': 'USDT',
  'transferencia_internacional': 'Transferencia Internacional'
};
type PaymentMethod = keyof typeof paymentMethods;

type PaymentDestination = 'credisalud' | 'consultorio';

interface PaymentDetails {
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  amount: number;
  destination: PaymentDestination;
}

const ProcessPaymentForm = ({ appointment, onConfirm, onClose }: { appointment: FirestoreAppointment, onConfirm: (details: PaymentDetails) => void, onClose: () => void }) => {
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pago_movil_bs');
    const [referenceNumber, setReferenceNumber] = useState('');
    const [amount, setAmount] = useState<string>((appointment.consultationPrice || 0).toString());
    const [destination, setDestination] = useState<PaymentDestination>('credisalud');
    const { toast } = useToast();

    const handleSubmit = () => {
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            toast({ variant: 'destructive', title: 'Error de Validación', description: 'Por favor, introduce un monto válido.' });
            return;
        }
        if (!referenceNumber) {
            toast({ variant: 'destructive', title: 'Error de Validación', description: 'El número de referencia es obligatorio.' });
            return;
        }
        onConfirm({
            paymentMethod,
            referenceNumber,
            amount: numericAmount,
            destination,
        });
    };

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>Registrar Información de Pago</DialogTitle>
                    <DialogDescription>
                        Completa los detalles del pago para la cita de <strong>{appointment.patientName}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    
                    <div className="space-y-2">
                        <Label htmlFor="payment-method">Forma de Pago</Label>
                        <Select value={paymentMethod} onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}>
                            <SelectTrigger id="payment-method"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {Object.entries(paymentMethods).map(([key, value]) => (
                                    <SelectItem key={key} value={key}>{value}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reference-number">Número de Referencia</Label>
                        <Input 
                            id="reference-number" 
                            placeholder="Ej: 00123456"
                            value={referenceNumber}
                            onChange={(e) => setReferenceNumber(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">Monto Pagado ($)</Label>
                            <Input 
                                id="amount" 
                                type="number"
                                placeholder="Ej: 40.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                             <Label htmlFor="destination">Pago Recibido En</Label>
                            <Select value={destination} onValueChange={(value: PaymentDestination) => setDestination(value)}>
                                <SelectTrigger id="destination"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="credisalud">CrediSalud</SelectItem>
                                    <SelectItem value="consultorio">Consultorio</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancelar</Button></DialogClose>
                    <Button type="button" onClick={handleSubmit}>Guardar Pago</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


export const AppointmentDetailPanel = ({ event, onClose }: { event: CalendarEvent | null, onClose: () => void }) => {
    const router = useRouter();
    const { toast } = useToast();
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [editableResource, setEditableResource] = useState(event?.resource);
    const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
    const [isSendingFeedback, setIsSendingFeedback] = useState(false);
    const [doctorAddress, setDoctorAddress] = useState<string | null>('Cargando dirección...');

    useEffect(() => {
        setEditableResource(event?.resource);
        setIsEditing(false);
        setDoctorAddress(null);

        const fetchExtraData = async () => {
            if (event?.resource) {
                const resource = event.resource;
                if (resource.patientUid) {
                    const profileSnap = await getDoc(doc(db, 'profiles', resource.patientUid));
                    setPatientProfile(profileSnap.exists() ? profileSnap.data() as UserProfile : null);
                }
                if (resource.clinicAddress) {
                    setDoctorAddress(resource.clinicAddress);
                } else if (resource.doctorId) {
                    const doctorSnap = await getDoc(doc(db, 'profiles', resource.doctorId));
                    if (doctorSnap.exists()) {
                        const docData = doctorSnap.data() as UserProfile;
                        setDoctorAddress(docData.doctorInfo?.clinicAddress || 'No especificada');
                    } else { setDoctorAddress('No especificada'); }
                } else { setDoctorAddress('No especificada'); }
            }
        };
        fetchExtraData();
    }, [event]);

    if (!event || !editableResource) return null;
    
    const resource = editableResource;

    const handleProcessPayment = async (details: PaymentDetails) => {
        if (!resource?.id || !resource.patientUid) {
            toast({ variant: 'destructive', title: "Error", description: "Faltan datos de la cita para registrar el pago." });
            return;
        }

        const appointmentRef = doc(db, 'appointments', resource.id);
        const profileRef = doc(db, 'profiles', resource.patientUid);
        const pulseReward = 15;

        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) throw new Error("El perfil del paciente no fue encontrado.");
                
                const profileData = profileDoc.data();
                const currentPulse = (profileData.crediPulse || 0) as number;
                
                transaction.update(appointmentRef, { 
                    status: 'completada',
                    paymentDetails: { 
                        method: details.paymentMethod,
                        destination: details.destination,
                        reference: details.referenceNumber,
                        amount: details.amount,
                        processedAt: Timestamp.now(),
                    },
                });
                transaction.update(profileRef, { crediPulse: currentPulse + pulseReward });
            });

            toast({ title: "Pago Procesado con Éxito", description: `La cita se marcó como completada y se otorgaron ${pulseReward} CrediPulsos.` });
            setIsProcessingPayment(false);
            onClose();

        } catch (error: any) {
            console.error("Error al procesar el pago:", error);
            toast({ variant: 'destructive', title: "Error en la transacción", description: error.message || "No se pudo registrar el pago." });
            setIsProcessingPayment(false);
        }
    };
    
    const handleSyncCalendar = async () => {
        if (!resource) return;
        setIsSyncing(true);
        try {
            const result = await syncGoogleCalendarEvent(resource);
            if (result.success && result.googleEventId) {
                setEditableResource(prev => prev ? { ...prev, googleEventId: result.googleEventId } : prev);
                toast({ title: 'Sincronizado con Google', description: 'La cita ha sido creada/actualizada en Google Calendar.' });
            } else {
                throw new Error(result.error || "Unknown error during sync");
            }
        } catch (error: any) {
            console.error('Error syncing with Google Calendar:', error);
            toast({ variant: 'destructive', title: 'Error de Sincronización', description: error.message || 'No se pudo sincronizar el evento.' });
        } finally {
            setIsSyncing(false);
        }
    };

    const handleSendReminder = async () => {
        if (!resource || !patientProfile?.email) return;
        setIsSendingReminder(true);
        try {
            await sendAppointmentConfirmationEmail({
                patientEmail: patientProfile.email,
                patientName: resource.patientName,
                doctorName: resource.doctorName,
                specialty: resource.specialty,
                appointmentDate: resource.appointmentDate instanceof Timestamp ? resource.appointmentDate.toDate() : new Date(resource.appointmentDate),
                consultationType: resource.consultationType,
                clinicAddress: doctorAddress || resource.clinicAddress
            });
            toast({ title: 'Éxito', description: 'Se ha enviado un recordatorio de la cita por correo.' });
        } catch (error: any) {
            console.error('Error sending reminder email:', error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar el recordatorio.' });
        } finally {
            setIsSendingReminder(false);
        }
    };

    // const handleSendFeedbackEmail = async () => {
    //     if (!resource?.id || !resource.patientUid || !patientProfile?.email) return;
    //     setIsSendingFeedback(true);
    //     try {
    //         await sendFeedbackRequestEmail({
    //             appointmentId: resource.id,
    //             patientId: resource.patientUid,
    //             patientEmail: patientProfile.email,
    //             patientName: resource.patientName,
    //             doctorName: resource.doctorName
    //         });
    //         toast({ title: 'Éxito', description: 'Se ha enviado la solicitud de valoración por correo.' });
    //     } catch (error: any) {
    //         console.error('Error sending feedback email:', error);
    //         toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar la solicitud de valoración.' });
    //     } finally {
    //         setIsSendingFeedback(false);
    //     }
    // };

    const handleCreateProposal = () => {
        if (!resource?.id) return;
        router.push(`/dashboard/admin/proposals/${resource.id}`);
    };

    const handleUpdateAppointment = async () => {
        if (!resource?.id) return;
        try {
            const { id, ...dataToUpdate } = resource;
            await updateDoc(doc(db, 'appointments', id), dataToUpdate);
            toast({ title: 'Cita Actualizada', description: 'Los cambios han sido guardados.' });
            setIsEditing(false);
        } catch (error) {
            console.error('Error updating appointment:', error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron guardar los cambios.' });
        }
    };

    const handleDeleteAppointment = async () => {
        if (!resource?.id) return;
        try {
            await deleteDoc(doc(db, 'appointments', resource.id));
            toast({ title: 'Cita Eliminada', description: 'La cita ha sido eliminada permanentemente.' });
            onClose();
        } catch (error) {
            console.error('Error deleting appointment:', error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar la cita.' });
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
    const statusTranslations: { [key: string]: string } = { programada: 'Programada', confirmada: 'Confirmada', cancelada: 'Cancelada', completada: 'Completada', clinic_payment_pending: 'Pendiente de Pago en Clínica', pending_payment_confirmation: 'Pago por Confirmar' };
    const translatedStatus = statusTranslations[resource.status] || resource.status;
    const startDate = resource.appointmentDate instanceof Timestamp ? resource.appointmentDate.toDate() : new Date(0);

    return (
        <>
            <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white shadow-xl z-50 p-6 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Detalles de la Cita</h2>
                    {!isEditing ? (
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}><Pencil className="h-4 w-4 mr-2" />Editar</Button>
                    ) : (
                        <Button variant="default" size="sm" onClick={handleUpdateAppointment}><Save className="h-4 w-4 mr-2" />Guardar Cambios</Button>
                    )}
                </div>

                <div className="flex-grow space-y-6 overflow-y-auto pr-2">
                    {/* ... (secciones existentes sin cambios) ... */}
                    <div className="space-y-4"><div className="grid grid-cols-2 gap-x-8 gap-y-4"><div><Label>Especialidad</Label><p className="font-semibold text-muted-foreground">{resource.specialty || 'No especificada'}</p></div><div><Label>Estado</Label><p className="font-semibold text-muted-foreground capitalize">{translatedStatus}</p></div><div><Label>Fecha</Label><p className="font-semibold text-muted-foreground">{new Date(startDate).toLocaleDateString()}</p></div><div><Label>Tipo de Consulta</Label><div className="flex items-center font-semibold text-muted-foreground"><Briefcase className="h-4 w-4 mr-2" /><p className="capitalize">{resource.consultationType || 'No especificado'}</p></div></div></div><div className="space-y-1"><Label>Ubicación</Label><div className="flex items-center font-semibold text-muted-foreground"><MapPin className="h-4 w-4 mr-2" /><p>{doctorAddress || 'No especificada'}</p></div></div></div>
                    <div className="border-t pt-4 space-y-4"><h3 className="text-lg font-semibold">Información del Paciente</h3><div className="grid grid-cols-2 gap-x-8 gap-y-4"><div><Label>Nombre</Label><p className="font-semibold text-muted-foreground">{patientFullName || 'Cargando...'}</p></div><div><Label>Email</Label><div className="flex items-center font-semibold text-muted-foreground"><Mail className="h-4 w-4 mr-2" /><p>{patientProfile?.email || 'No disponible'}</p></div></div><div><Label>Teléfono</Label><div className="flex items-center font-semibold text-muted-foreground"><Phone className="h-4 w-4 mr-2" /><p>{patientProfile?.telefono || 'No disponible'}</p></div></div><div><Label>ADN Cliente (Referido)</Label><div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary mt-1"><p className="font-mono text-sm font-bold text-primary tracking-widest">{patientProfile?.referralCode || 'N/A'}</p><Button variant="ghost" size="icon" onClick={() => handleCopyCode(patientProfile?.referralCode)}><Copy className="h-4 w-4" /></Button></div></div></div></div>
                    <div className="border-t pt-4 space-y-4"><h3 className="text-lg font-semibold">Información del Doctor</h3><div className="grid grid-cols-2 gap-x-8 gap-y-4"><div><Label>Nombre</Label><p className="font-semibold text-muted-foreground">{resource.doctorName}</p></div></div></div>

                    {/* --- INICIO: SECCIÓN DE FEEDBACK --- */}
                    {(resource.feedbackAttended || typeof resource.feedbackRating === 'number' || resource.feedbackComment) ? (
                        <div className="border-t pt-4 space-y-4">
                            <h3 className="text-lg font-semibold">Feedback del Paciente</h3>
                            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                                {resource.feedbackAttended && (
                                    <div>
                                        <Label>Confirmó Asistencia</Label>
                                        <p className={`font-semibold text-lg ${resource.feedbackAttended === 'yes' ? 'text-green-600' : 'text-red-600'}`}>
                                            {resource.feedbackAttended === 'yes' ? 'Sí' : 'No'}
                                        </p>
                                    </div>
                                )}
                                {typeof resource.feedbackRating === 'number' && (
                                    <div>
                                        <Label>Valoración</Label>
                                        <StarRating rating={resource.feedbackRating} />
                                    </div>
                                )}
                            </div>
                            {resource.feedbackComment && (
                                <div className="space-y-1">
                                    <Label>Comentario Adicional</Label>
                                    <blockquote className="mt-1 border-l-2 pl-6 italic bg-secondary p-3 rounded-r-md">
                                        "{resource.feedbackComment}"
                                    </blockquote>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="border-t pt-4 text-center text-sm text-muted-foreground">
                           Aún no se ha recibido feedback para esta cita.
                        </div>
                    )}
                    {/* --- FIN: SECCIÓN DE FEEDBACK --- */}

                    <div className="border-t pt-4 space-y-2"><Label>ID de Cita (Uso Interno)</Label><div className="flex items-center text-muted-foreground"><Hash className="h-4 w-4 mr-2" /><p className="font-mono text-xs">{resource.id}</p></div></div>
                </div>

                <div className="flex-shrink-0 space-y-2 mt-6 border-t pt-6">
                    {/* ... (botones sin cambios) ... */}
                    <div className="grid grid-cols-2 gap-2">
                        <Button className="w-full bg-green-600 hover:bg-green-700" disabled={isEditing} onClick={() => setIsProcessingPayment(true)}>
                            <DollarSign className="h-4 w-4 mr-2" /> Procesar Pago
                        </Button>
                        {/* <Button className="w-full" variant="outline" onClick={handleSendFeedbackEmail} disabled={isEditing || isSendingFeedback}><Star className={`h-4 w-4 mr-2 ${isSendingFeedback ? 'animate-spin' : ''}`} />{isSendingFeedback ? 'Enviando...' : 'Enviar Valoración'}</Button> */}
                        <Button className="w-full" variant="outline" disabled={true}><Star className="h-4 w-4 mr-2" />Enviar Valoración</Button>
                        <Button className="w-full" onClick={handleCreateProposal} disabled={isEditing}><FileText className="h-4 w-4 mr-2" /> Agregar Presupuesto</Button>
                        <Button className="w-full" variant="outline" onClick={handleSendReminder} disabled={isEditing || isSendingReminder}><Mail className={`h-4 w-4 mr-2 ${isSendingReminder ? 'animate-spin' : ''}`} />{isSendingReminder ? 'Enviando...' : 'Recordar Cita'}</Button>
                    </div>
                    <Button className="w-full" onClick={handleSyncCalendar} disabled={isEditing || isSyncing}><RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />{isSyncing ? 'Sincronizando...' : (resource.googleEventId ? 'Refrescar en Google' : 'Crear en Google')}</Button>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" className="w-full" onClick={() => { setIsEditing(false); onClose(); }}>{isEditing ? 'Cancelar Edición' : 'Cerrar'}</Button>
                        <AlertDialog><AlertDialogTrigger asChild><Button variant="destructive" className="w-full" disabled={isEditing}><Trash2 className="h-4 w-4 mr-2" />Eliminar Cita</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>¿Estás seguro?</AlertDialogTitle><AlertDialogDescription>Esta acción es permanente. La cita se eliminará de la base de datos.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">Sí, eliminar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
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
