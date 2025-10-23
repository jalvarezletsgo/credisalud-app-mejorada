'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, Timestamp, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile } from '@/types';
import { useToast } from '@/components/ui/use-toast';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, User, Mail, Phone, Briefcase, Hash, MapPin, Calendar, Clock, DollarSign, Star, MessageSquareQuote, CheckSquare, XCircle, RotateCcw } from 'lucide-react';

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

export default function AppointmentRecordPage() {
    const { id } = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const [appointment, setAppointment] = useState<Appointment | null>(null);
    const [patient, setPatient] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id || typeof id !== 'string') return;
        
        const fetchData = async () => {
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
        };
        
        fetchData();
    }, [id, toast]);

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

                // Si el paciente confirmó asistencia y el admin confirma la inasistencia, se revierte el premio.
                if (newStatus === 'cancelada' && appointment.status === 'pre_completada') {
                    pulseChange = -30; // Revertir los 30 puntos que ganó
                }
                
                transaction.update(appointmentRef, { status: newStatus, finalizedBy: 'credisalud', finalizedAt: Timestamp.now() });
                if (pulseChange !== 0) {
                    transaction.update(profileRef, { crediPulse: Math.max(0, currentPulse + pulseChange) });
                }
            });
            toast({ title: 'Estado Actualizado', description: `La cita ahora está marcada como ${newStatus}.` });
            // Forzar recarga de datos
            const updatedDoc = await getDoc(appointmentRef);
            setAppointment(updatedDoc.data() as Appointment);

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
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

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto">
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
                {/* Columna de Paciente */}
                <Card className="lg:col-span-1">
                    <CardHeader><CardTitle>Información del Paciente</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <DetailItem icon={User} label="Nombre" value={patientFullName} />
                        <DetailItem icon={Mail} label="Email" value={patient.email} />
                        <DetailItem icon={Phone} label="Teléfono" value={patient.telefono || 'No proveído'} />
                    </CardContent>
                </Card>

                {/* Columna de Cita */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Detalles de la Cita</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6">
                             <DetailItem icon={Briefcase} label="Especialidad" value={appointment.specialty} />
                             <DetailItem icon={User} label="Doctor" value={appointment.doctorName} />
                             <DetailItem icon={MapPin} label="Ubicación" value={appointment.clinicAddress || 'No especificada'} />
                             <DetailItem icon={Calendar} label="Fecha" value={format(appointmentDate, "d MMMM yyyy", { locale: es })} />
                             <DetailItem icon={Clock} label="Hora" value={format(appointmentDate, "h:mm a", { locale: es })} />
                             <DetailItem icon={DollarSign} label="Costo Consulta" value={`$${appointment.consultationPrice.toFixed(2)}`} />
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
                            {appointment.feedbackAttended || typeof appointment.feedbackRating === 'number' ? (
                                <div className="space-y-4">
                                    <DetailItem icon={CheckSquare} label="Paciente confirmó asistencia" value={appointment.feedbackAttended === 'yes' ? 'Sí' : 'No'} />
                                    {typeof appointment.feedbackRating === 'number' && (
                                        <div className="space-y-1">
                                            <Label>Valoración</Label>
                                            <StarRating rating={appointment.feedbackRating} />
                                        </div>
                                    )}
                                    {appointment.feedbackComment && (
                                        <div className="space-y-1">
                                            <Label>Comentario Adicional</Label>
                                            <blockquote className="mt-1 border-l-2 pl-6 italic bg-secondary p-3 rounded-r-md flex items-center gap-3">
                                                 <MessageSquareQuote className="h-5 w-5 flex-shrink-0" />
                                                "{appointment.feedbackComment}"
                                            </blockquote>
                                        </div>
                                    )}
                                </div>
                            ) : <p className="text-muted-foreground">Aún no se ha recibido feedback para esta cita.</p>}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// ShadCN Label Component (ya que no se puede importar directamente)
const Label = ({ children, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" {...props}>
    {children}
  </label>
);
