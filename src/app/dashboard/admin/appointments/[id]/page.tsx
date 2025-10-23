
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, Timestamp, runTransaction, updateDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile } from '@/types';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { sendFeedbackRequestEmail, sendAppointmentConfirmationEmail, syncGoogleCalendarEvent } from '@/app/dashboard/admin/user-management/actions';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, User, Mail, Phone, Briefcase, Hash, MapPin, Calendar, Clock, DollarSign, Star, MessageSquareQuote, CheckSquare, XCircle, RotateCcw, FileText, RefreshCw, Trash2, Send } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';


const StarRating = ({ rating }: { rating: number }) => (
    <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
            <Star key={i} className={`h-5 w-5 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
        ))}
    </div>
);

const DetailItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | React.ReactNode }) => (
    <div className="space-y-1">
        <Label>{label}</Label>
        <div className="flex items-center font-semibold text-muted-foreground">
            <Icon className="h-4 w-4 mr-2" />
            <p>{value}</p>
        </div>
    </div>
);

type PaymentMethod = 'cash_usd' | 'cash_ves' | 'pago_movil' | 'zelle' | 'usdt' | 'international_transfer';
type PaymentRecipient = 'credisalud' | 'doctor';

const ProcessPaymentForm = ({ appointment, onConfirm, onClose }: { appointment: Appointment, onConfirm: (details: any) => void, onClose: () => void }) => {
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_usd');
    const [paidTo, setPaidTo] = useState<PaymentRecipient>('credisalud');
    const [exchangeRate, setExchangeRate] = useState<string>('');
    const [notes, setNotes] = useState<string>('');

    const handleSubmit = () => {
        const requiresRate = ['cash_ves', 'pago_movil'].includes(paymentMethod);
        if (requiresRate && (!exchangeRate || parseFloat(exchangeRate) <= 0)) {
            alert('Por favor, introduce una tasa de cambio válida para este método de pago.');
            return;
        }
        onConfirm({
            paymentMethod,
            paidTo,
            exchangeRate: requiresRate ? parseFloat(exchangeRate) : null,
            notes,
        });
    };
    
    const requiresExchangeRate = ['cash_ves', 'pago_movil'].includes(paymentMethod);

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Procesar Pago</DialogTitle>
                    <DialogDescription>
                        Confirma los detalles del pago recibido para la cita de <strong>{appointment.patientName}</strong>.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="p-4 rounded-lg bg-secondary text-center">
                        <Label>Monto Total de la Consulta</Label>
                        <p className="text-3xl font-bold text-primary">${(appointment.consultationPrice || 0).toFixed(2)}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="payment-method">Método de Pago</Label>
                            <Select value={paymentMethod} onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}>
                                <SelectTrigger id="payment-method"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash_usd">Efectivo (USD)</SelectItem>
                                    <SelectItem value="cash_ves">Efectivo (Bolívares)</SelectItem>
                                    <SelectItem value="pago_movil">Pago Móvil (Bolívares)</SelectItem>
                                    <SelectItem value="zelle">Zelle</SelectItem>
                                    <SelectItem value="usdt">USDT</SelectItem>
                                    <SelectItem value="international_transfer">Transferencia Intl.</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="paid-to">Pago Recibido Por</Label>
                             <Select value={paidTo} onValueChange={(value: PaymentRecipient) => setPaidTo(value)}>
                                <SelectTrigger id="paid-to"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="credisalud">CrediSalud</SelectItem>
                                    <SelectItem value="doctor">Doctor</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {requiresExchangeRate && (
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
                            placeholder="Ej: Pago parcial, Zelle de Juan Pérez..."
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


export default function AppointmentRecordPage() {
    const { id } = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const [appointment, setAppointment] = useState<Appointment | null>(null);
    const [patient, setPatient] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isSendingFeedback, setIsSendingFeedback] = useState(false);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    const fetchData = useMemo(() => async () => {
        if (!id || typeof id !== 'string') return;
        
        setLoading(true);
        const appointmentRef = doc(db, 'appointments', id);
        const appointmentSnap = await getDoc(appointmentRef);

        if (!appointmentSnap.exists()) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se encontró la cita.' });
            setLoading(false);
            return;
        }

        const appData = { ...appointmentSnap.data(), id: appointmentSnap.id } as Appointment;
        setAppointment(appData);

        if (appData.patientUid) {
            const patientRef = doc(db, 'profiles', appData.patientUid);
            const patientSnap = await getDoc(patientRef);
            if (patientSnap.exists()) {
                setPatient(patientSnap.data() as UserProfile);
            }
        }
        setLoading(false);
    }, [id, toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleUpdateStatus = async (newStatus: 'completada' | 'cancelada' | 'confirmada') => {
        if (!appointment || !patient) return;
        
        const appointmentRef = doc(db, 'appointments', id as string);
        const profileRef = doc(db, 'profiles', patient.uid);

        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) throw new Error("El perfil del paciente no fue encontrado.");
                
                const currentPulse = profileDoc.data().crediPulse || 0;
                let pulseChange = 0;

                if (newStatus === 'cancelada' && appointment.status === 'pre_completada') {
                    pulseChange = -30;
                }
                
                transaction.update(appointmentRef, { status: newStatus, finalizedBy: 'credisalud', finalizedAt: Timestamp.now() });
                if (pulseChange !== 0) {
                    transaction.update(profileRef, { crediPulse: Math.max(0, currentPulse + pulseChange) });
                }
            });
            toast({ title: 'Estado Actualizado', description: `La cita ahora está marcada como ${newStatus}.` });
            fetchData();

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        }
    };
    
    const handleCreateProposal = async () => {
        if (!appointment) return;
        router.push(`/dashboard/admin/proposals/${appointment.id}`);
    };

    const handleSyncCalendar = async () => {
        if (!appointment?.id || !appointment?.appointmentDate) {
            toast({ variant: 'destructive', title: "Datos incompletos" });
            return;
        }
        setIsSyncing(true);
        const result = await syncGoogleCalendarEvent({
            id: appointment.id,
            patientName: appointment.patientName,
            doctorName: appointment.doctorName,
            specialty: appointment.specialty,
            appointmentDate: appointment.appointmentDate,
            googleEventId: appointment.googleEventId,
        });

        if (result.success) {
            toast({ title: "Sincronización Exitosa", description: "La cita se actualizó en Google Calendar." });
            await fetchData();
        } else {
            toast({ variant: 'destructive', title: "Error de Sincronización", description: result.error });
        }
        setIsSyncing(false);
    };

     const handleSendFeedback = async () => {
        if (!appointment || !patient) return;
        setIsSendingFeedback(true);
        try {
            const result = await sendFeedbackRequestEmail({
                patientEmail: patient.email,
                patientName: `${patient.nombre} ${patient.apellido}`,
                doctorName: appointment.doctorName,
                appointmentId: appointment.id,
                patientId: patient.uid,
            });
            if (result.success) {
                toast({ title: 'Correo de Feedback Enviado', description: `Se ha enviado la solicitud a ${patient.email}.` });
            } else {
                throw new Error(result.error || 'Error desconocido');
            }
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error al Enviar Correo', description: error.message });
        } finally {
            setIsSendingFeedback(false);
        }
    };
    
    const handleSendReminder = async () => {
        if (!appointment || !patient) return;
        setIsSendingReminder(true);
        try {
            const result = await sendAppointmentConfirmationEmail({
                patientEmail: patient.email,
                patientName: `${patient.nombre} ${patient.apellido}`,
                doctorName: appointment.doctorName,
                specialty: appointment.specialty,
                appointmentDate: appointment.appointmentDate.toDate(),
                clinicAddress: appointment.clinicAddress,
            });
            if (result.success) {
                toast({ title: 'Recordatorio Enviado', description: `Se ha reenviado la confirmación a ${patient.email}.` });
            } else {
                throw new Error(result.error || 'Error desconocido.');
            }
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error al Enviar Recordatorio', description: error.message });
        } finally {
            setIsSendingReminder(false);
        }
    };

    const handleDeleteAppointment = async () => {
        if (!appointment) return;
        try {
            await deleteDoc(doc(db, 'appointments', appointment.id));
            toast({ title: "Cita Eliminada", description: "La cita ha sido eliminada permanentemente." });
            router.push('/dashboard/operations-center');
        } catch (error) {
            toast({ variant: 'destructive', title: "Error", description: "No se pudo eliminar la cita." });
        }
    };
    
    const handleProcessPayment = async (paymentDetails: any) => {
        if (!appointment || !appointment.id || !appointment.patientUid) return;

        const appointmentRef = doc(db, 'appointments', appointment.id);
        const profileRef = doc(db, 'profiles', appointment.patientUid);

        try {
            await runTransaction(db, async (transaction) => {
                const profileDoc = await transaction.get(profileRef);
                if (!profileDoc.exists()) throw new Error("El perfil del paciente no fue encontrado.");
                
                const currentPulse = profileDoc.data().crediPulse || 0;
                
                transaction.update(appointmentRef, { 
                    status: 'completada',
                    paymentMethod: paymentDetails.paymentMethod,
                    paymentRecipient: paymentDetails.paidTo, // NUEVO CAMPO
                    exchangeRate: paymentDetails.exchangeRate,
                    paymentNotes: paymentDetails.notes,
                    paidAt: Timestamp.now(),
                });
                transaction.update(profileRef, { crediPulse: currentPulse + 15 });
            });

            toast({ title: "Pago Procesado", description: "La cita se marcó como completada." });
            setIsProcessingPayment(false);
            fetchData();
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Error en la transacción", description: error.message });
            setIsProcessingPayment(false);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center p-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!appointment || !patient) {
        return <div>No se encontraron datos.</div>;
    }

    const patientFullName = `${patient.nombre || ''} ${patient.apellido || ''}`.trim() || patient.email;
    const appointmentDate = appointment.appointmentDate.toDate();
    const canProcessPayment = ['clinic_payment_pending', 'confirmada', 'pre_completada'].includes(appointment.status);

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            <div className="flex items-center mb-6">
                <Button variant="outline" size="icon" className="mr-4" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold">Expediente de Cita</h1>
                    <p className="text-muted-foreground">ID: {id}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Información General</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-4">
                                <DetailItem icon={User} label="Paciente" value={patientFullName} />
                                <DetailItem icon={Mail} label="Email" value={patient.email} />
                                <DetailItem icon={Phone} label="Teléfono" value={patient.telefono || 'No proveído'} />
                                <DetailItem icon={Hash} label="ID de Paciente" value={<span className="font-mono text-xs">{patient.uid}</span>} />
                            </div>
                            <div className="space-y-4">
                                <DetailItem icon={Briefcase} label="Especialidad" value={appointment.specialty} />
                                <DetailItem icon={User} label="Doctor" value={appointment.doctorName} />
                                <DetailItem icon={MapPin} label="Ubicación" value={appointment.clinicAddress || 'No especificada'} />
                                <DetailItem icon={Calendar} label="Fecha y Hora" value={format(appointmentDate, "d MMM yyyy, h:mm a", { locale: es })} />
                            </div>
                        </CardContent>
                    </Card>

                    {appointment.status === 'pre_completada' && (
                        <Card className="border-amber-500 bg-amber-50">
                            <CardHeader>
                                <CardTitle className="text-amber-800">Acción Requerida: Verificar Cita</CardTitle>
                                <CardDescription className="text-amber-700">El paciente ha indicado que asistió. Por favor, confirma con el doctor y actualiza el estado.</CardDescription>
                            </CardHeader>
                            <CardContent className="flex gap-4">
                                <Button onClick={() => handleUpdateStatus('completada')} className="w-full bg-green-600 hover:bg-green-700"><CheckSquare className="mr-2 h-4 w-4" /> Marcar como Completada</Button>
                                <Button onClick={() => handleUpdateStatus('cancelada')} variant="destructive" className="w-full"><XCircle className="mr-2 h-4 w-4" /> Marcar como Inasistencia</Button>
                                <Button onClick={() => handleUpdateStatus('confirmada')} variant="outline" className="w-full"><RotateCcw className="mr-2 h-4 w-4" /> Volver a Confirmada</Button>
                            </CardContent>
                        </Card>
                    )}

                    <Card>
                        <CardHeader><CardTitle>Feedback del Paciente</CardTitle></CardHeader>
                        <CardContent>
                            {appointment.feedbackAttended || typeof appointment.feedbackRating === 'number' || appointment.feedbackComment ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-6">
                                        <div className="space-y-1">
                                            <Label>Asistencia Confirmada</Label>
                                            <p className={`font-bold flex items-center gap-2 ${appointment.feedbackAttended === 'yes' ? 'text-green-600' : 'text-red-600'}`}>
                                                {appointment.feedbackAttended === 'yes' ? <CheckSquare className="h-5 w-5"/> : <XCircle className="h-5 w-5" />}
                                                {appointment.feedbackAttended === 'yes' ? 'Sí' : 'No'}
                                            </p>
                                        </div>
                                        {typeof appointment.feedbackRating === 'number' && (
                                            <div className="space-y-1">
                                                <Label>Valoración</Label>
                                                <StarRating rating={appointment.feedbackRating} />
                                            </div>
                                        )}
                                    </div>
                                    {appointment.feedbackComment && (
                                        <div className="space-y-1 pt-4 border-t">
                                            <Label>Comentario Adicional</Label>
                                            <blockquote className="mt-1 border-l-2 pl-4 italic text-muted-foreground">
                                                "{appointment.feedbackComment}"
                                            </blockquote>
                                        </div>
                                    )}
                                </div>
                            ) : <p className="text-muted-foreground text-sm">Aún no se ha recibido feedback para esta cita.</p>}
                        </CardContent>
                    </Card>
                </div>
                
                <div className="lg:col-span-1 space-y-4">
                    <Card>
                        <CardHeader><CardTitle>Acciones</CardTitle></CardHeader>
                        <CardContent className="flex flex-col space-y-2">
                             {canProcessPayment && (
                                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => setIsProcessingPayment(true)}>
                                    <DollarSign className="h-4 w-4 mr-2" /> Procesar Pago
                                </Button>
                             )}
                            <Button className="w-full" onClick={handleCreateProposal}>
                                <FileText className="h-4 w-4 mr-2" /> Crear/Ver Presupuesto
                            </Button>
                             <Button className="w-full" onClick={handleSendReminder} disabled={isSendingReminder}>
                                <Mail className={`h-4 w-4 mr-2 ${isSendingReminder ? 'animate-spin' : ''}`} />
                                {isSendingReminder ? 'Enviando...' : 'Recordar Cita por Correo'}
                            </Button>
                            <Button variant="outline" className="w-full" onClick={handleSendFeedback} disabled={isSendingFeedback}>
                                <Send className={`h-4 w-4 mr-2 ${isSendingFeedback ? 'animate-spin' : ''}`} />
                                {isSendingFeedback ? 'Enviando...' : 'Solicitar Feedback'}
                            </Button>
                            <Button variant="outline" className="w-full" onClick={handleSyncCalendar} disabled={isSyncing}>
                                <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                                {isSyncing ? 'Sincronizando...' : (appointment.googleEventId ? 'Refrescar en Google' : 'Crear en Google')}
                            </Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                     <Button variant="destructive" className="w-full">
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Eliminar Cita
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader><AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle><AlertDialogDescription>Esta acción no se puede deshacer. Esto eliminará permanentemente la cita de la base de datos.</AlertDialogDescription></AlertDialogHeader>
                                    <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={handleDeleteAppointment}>Sí, eliminar</AlertDialogAction></AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardContent>
                    </Card>
                </div>
            </div>
            {isProcessingPayment && (
                <ProcessPaymentForm 
                    appointment={appointment}
                    onConfirm={handleProcessPayment}
                    onClose={() => setIsProcessingPayment(false)}
                />
            )}
        </div>
    );
}
