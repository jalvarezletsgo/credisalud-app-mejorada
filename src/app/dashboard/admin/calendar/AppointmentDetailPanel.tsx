'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Event as BigCalendarEvent } from 'react-big-calendar';
import { Timestamp, doc, getDoc, addDoc, collection, updateDoc, deleteDoc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail } from '../user-management/actions';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Pencil, Save, Trash2, RefreshCw, Briefcase, Hash, Copy, FileText, DollarSign, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, isValid } from 'date-fns';
import { es } from 'date-fns/locale';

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
    
    // --- ESTADO UNIFICADO ---
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    
    const [details, setDetails] = useState({
      appointment: event?.resource,
      patientProfile: null as UserProfile | null,
      doctorAddress: event?.resource?.clinicAddress || null as string | null,
    });

    useEffect(() => {
        if (!event?.resource) {
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            setIsLoading(true);
            const resource = event.resource;
            let patientProfile: UserProfile | null = null;
            let doctorAddress: string | null = resource.clinicAddress || null;

            try {
                // 1. Obtener perfil del paciente
                if (resource.patientUid) {
                    const profileSnap = await getDoc(doc(db, 'profiles', resource.patientUid));
                    if (profileSnap.exists()) {
                        patientProfile = profileSnap.data() as UserProfile;
                    }
                }

                // 2. Si no hay dirección en la cita, buscarla en el perfil del doctor
                if (!doctorAddress && resource.doctorId) {
                    const doctorSnap = await getDoc(doc(db, 'profiles', resource.doctorId));
                    if (doctorSnap.exists()) {
                        doctorAddress = (doctorSnap.data() as UserProfile).doctorInfo?.clinicAddress || 'Dirección no disponible';
                    }
                }
                
                setDetails({
                    appointment: resource,
                    patientProfile: patientProfile,
                    doctorAddress: doctorAddress
                });

            } catch (error) {
                console.error("Error fetching details:", error);
                toast({ variant: 'destructive', title: "Error", description: "No se pudieron cargar todos los detalles." });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [event, toast]);


    const handleSyncCalendar = async () => {
        if (!details.appointment?.id || !event?.start) {
            toast({ variant: 'destructive', title: "Datos incompletos" });
            return;
        }
        setIsSyncing(true);
        const resourceToSync = { ...details.appointment, clinicAddress: details.doctorAddress };
        const result = await syncGoogleCalendarEvent(resourceToSync as any);

        if (result.success) {
            toast({ title: "Sincronización Exitosa" });
            if (!details.appointment.googleEventId && result.googleEventId) {
              const appointmentRef = doc(db, 'appointments', details.appointment.id);
              await updateDoc(appointmentRef, { googleEventId: result.googleEventId });
            }
        } else {
            toast({ variant: 'destructive', title: "Error de Sincronización", description: result.error });
        }
        setIsSyncing(false);
    };
    
    const handleSendReminder = async () => {
        if (!details.appointment?.patientEmail || !event?.start) return;
        setIsSendingReminder(true);
        const result = await sendAppointmentConfirmationEmail({
            patientEmail: details.appointment.patientEmail,
            patientName: details.appointment.patientName,
            doctorName: details.appointment.doctorName,
            specialty: details.appointment.specialty,
            appointmentDate: event.start,
            consultationType: details.appointment.consultationType,
            clinicAddress: details.doctorAddress,
        });
        toast({ title: result.success ? "Recordatorio Enviado" : "Error al Enviar", description: result.error, variant: result.success ? 'default' : 'destructive'});
        setIsSendingReminder(false);
    };

    const handleCreateProposal = async () => {
        if (!details.appointment?.id) return;
        try {
            const proposalData = {
                appointmentId: details.appointment.id,
                patientUid: details.appointment.patientUid,
                doctorName: details.appointment.doctorName,
                status: 'draft',
                createdAt: Timestamp.now(),
                patientName: details.appointment.patientName,
                specialty: details.appointment.specialty,
            };
            const newProposalRef = await addDoc(collection(db, "proposals"), proposalData);
            toast({ title: "Propuesta creada", description: "Redirigiendo..." });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
        }
    };

    const handleUpdateAppointment = async () => {
        if (!details.appointment?.id) return;
        const { id, patientName, doctorName, specialty } = details.appointment;
        try {
            await updateDoc(doc(db, 'appointments', id), { patientName, doctorName, specialty });
            toast({ title: "Cita Actualizada" });
            setIsEditing(false);
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo actualizar." });
        }
    };

    const handleDeleteAppointment = async () => {
        if (!details.appointment?.id) return;
        try {
            await deleteDoc(doc(db, 'appointments', details.appointment.id));
            toast({ title: "Cita Eliminada" });
            onClose();
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar." });
        }
    };
    
    const handleProcessPayment = async (paymentDetails: any) => {
        if (!details.appointment?.id || !details.appointment.patientUid) return;
        try {
            await runTransaction(db, async (transaction) => {
                const profileRef = doc(db, 'profiles', details.appointment!.patientUid);
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) throw new Error("Perfil de paciente no encontrado.");
                
                transaction.update(doc(db, 'appointments', details.appointment!.id), { 
                    status: 'completada', ...paymentDetails, paidAt: Timestamp.now()
                });
                transaction.update(profileRef, { crediPulse: (profileDoc.data().crediPulse || 0) + 15 });
            });
            toast({ title: "Pago Procesado" });
            setIsProcessingPayment(false);
            onClose();
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error en transacción", description: error.message });
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDetails(prev => ({ ...prev, appointment: { ...prev.appointment!, [name]: value } }));
    };
    
    const handleCopyCode = (code: string | undefined) => {
        if (code) {
          navigator.clipboard.writeText(code);
          toast({title: '¡Copiado!'});
        }
    };

    if (isLoading) {
        return (
            <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex items-center justify-center">
                <p>Cargando detalles...</p>
            </div>
        );
    }
    
    if (!details.appointment) {
        return null;
    }
    
    const { appointment, patientProfile, doctorAddress } = details;
    const patientFullName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : appointment.patientName;
    const translatedStatus = statusTranslations[appointment.status] || appointment.status;
    const startDate = appointment.appointmentDate instanceof Timestamp ? appointment.appointmentDate.toDate() : new Date(0);
    const canProcessPayment = ['clinic_payment_pending', 'confirmada'].includes(appointment.status);
    const anyActionInProgress = isSyncing || isSendingReminder || isProcessingPayment;

    return (
        <>
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Detalles de la Cita</h2>
                {!isEditing ? (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}><Pencil className="h-4 w-4 mr-2" />Editar</Button>
                ) : (
                    <Button variant="default" size="sm" onClick={handleUpdateAppointment}><Save className="h-4 w-4 mr-2" />Guardar</Button>
                )}
            </div>

            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                 <div className="space-y-1"><Label>Paciente</Label>{isEditing ? <Input name="patientName" value={appointment.patientName || ''} onChange={handleInputChange} /> : <p className="text-muted-foreground">{patientFullName}</p>}</div>
                 <div className="space-y-1"><Label>Doctor</Label>{isEditing ? <Input name="doctorName" value={appointment.doctorName || ''} onChange={handleInputChange} /> : <p className="text-muted-foreground">{appointment.doctorName}</p>}</div>
                 <div className="space-y-1"><Label>Especialidad</Label>{isEditing ? <Input name="specialty" value={appointment.specialty || ''} onChange={handleInputChange} /> : <p className="text-muted-foreground">{appointment.specialty}</p>}</div>
                 <div className="space-y-1"><Label>Estado</Label><p className="text-muted-foreground capitalize">{translatedStatus}</p></div>
                 <div className="space-y-1"><Label>Fecha</Label><p className="text-muted-foreground">{isValid(startDate) ? format(startDate, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p></div>
                 <div className="space-y-1"><Label>Tipo</Label><p className="flex items-center text-muted-foreground"><Briefcase className="h-4 w-4 mr-2"/>{appointment.consultationType || 'N/A'}</p></div>
                 <div className="space-y-1"><Label>Ubicación</Label><p className="flex items-center text-muted-foreground"><MapPin className="h-4 w-4 mr-2"/>{doctorAddress || 'No especificada'}</p></div>
                 <div className="space-y-1"><Label>ID de Cita</Label><p className="flex items-center text-muted-foreground"><Hash className="h-4 w-4 mr-2"/>{appointment.id}</p></div>
                 {patientProfile?.referralCode && <div className="space-y-1"><Label>ADN Cliente</Label><div className="flex items-center justify-between w-full p-2 rounded-md bg-secondary"><p className="font-mono text-sm font-bold text-primary tracking-widest">{patientProfile.referralCode}</p><Button variant="ghost" size="icon" onClick={() => handleCopyCode(patientProfile?.referralCode)}><Copy className="h-4 w-4" /></Button></div></div>}
            </div>

            <div className="flex-shrink-0 space-y-2 mt-6 border-t pt-6">
                 {canProcessPayment && <Button className="w-full bg-green-600 hover:bg-green-700" disabled={isEditing || anyActionInProgress} onClick={() => setIsProcessingPayment(true)}><DollarSign className="h-4 w-4 mr-2" /> Procesar Pago</Button>}
                 <Button className="w-full" onClick={handleSyncCalendar} disabled={isEditing || anyActionInProgress}><RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />{isSyncing ? 'Sincronizando...' : (appointment.googleEventId ? 'Refrescar Google' : 'Crear en Google')}</Button>
                 <Button className="w-full" onClick={handleCreateProposal} disabled={isEditing || anyActionInProgress}><FileText className="h-4 w-4 mr-2" /> Agregar Presupuesto</Button>
                 <Button className="w-full" variant="outline" onClick={handleSendReminder} disabled={isEditing || anyActionInProgress}><Mail className={`h-4 w-4 mr-2 ${isSendingReminder ? 'animate-spin' : ''}`} />{isSendingReminder ? 'Enviando...' : 'Recordar Cita'}</Button>
                 <Button variant="outline" className="w-full" onClick={() => { setIsEditing(false); onClose(); }}>{isEditing ? 'Cancelar Edición' : 'Cerrar'}</Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild><Button variant="destructive" className="w-full" disabled={isEditing || anyActionInProgress}><Trash2 className="h-4 w-4 mr-2" />Eliminar Cita</Button></AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader><AlertDialogTitle>¿Estás seguro?</AlertDialogTitle><AlertDialogDescription>Esta acción es permanente y no se puede deshacer.</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">Sí, eliminar</AlertDialogAction></AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
        {isProcessingPayment && <ProcessPaymentForm appointment={appointment} onConfirm={handleProcessPayment} onClose={() => setIsProcessingPayment(false)} />}
        </>
    );
};
