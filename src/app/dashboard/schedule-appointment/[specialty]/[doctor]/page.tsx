'use client'

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { getDoctorById, getSpecialtyBySlug, SpecialtySlug } from '@/lib/doctors';
import { useAuth } from '@/context/AuthContext';
import { createAppointment } from '@/lib/firebase/firestore'; 
import type { NewAppointmentData } from '@/lib/firebase/firestore';
import { Timestamp } from 'firebase/firestore';
import Link from 'next/link';
import Image from 'next/image';
import type { UserProfile } from '@/types';
import { Hospital, CreditCard, CalendarIcon, Clock, Upload, Banknote } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { es } from 'date-fns/locale';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';


const availableTimes = ['15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];

type PaymentMethod = 'CrediSalud' | 'Consultorio';

export default function ScheduleAppointmentPage() {
    const params = useParams();
    const router = useRouter();
    // CORRECCIÓN: Usamos user y userProfile del hook, que ahora manejan la suplantación
    const { user, userProfile } = useAuth();
    const specialtySlug = params.specialty as SpecialtySlug;
    const doctorId = params.doctor as string;

    const doctor = getDoctorById(doctorId);
    const specialtyName = getSpecialtyBySlug(specialtySlug);

    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
    const [paymentReference, setPaymentReference] = useState('');
    const [paymentImage, setPaymentImage] = useState<File | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // YA NO NECESITAMOS ESTE BLOQUE, userProfile viene del contexto
    // const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    // useEffect(() => {
    //     const fetchProfile = async () => {
    //         if (user?.uid) {
    //             const profile = await getUserProfile(user.uid);
    //             setUserProfile(profile);
    //         }
    //     };
    //     fetchProfile();
    // }, [user]);

    const handleConfirmAppointment = async () => {
        if (!user || !userProfile || !date || !selectedTime || !doctor || !specialtyName || !paymentMethod) {
            setError('Por favor, completa todos los campos: fecha, hora y forma de pago.');
            return;
        }

        if (paymentMethod === 'CrediSalud' && !paymentReference) {
             setError('Por favor, introduce el número de referencia del pago.');
             return;
        }

        setIsLoading(true);
        setError(null);

        const appointmentDate = new Date(date);
        const [hours, minutes] = selectedTime.split(':').map(Number);
        appointmentDate.setHours(hours, minutes, 0, 0);
        
        let appointmentStatus = "programada";
        if (paymentMethod === 'CrediSalud') {
            appointmentStatus = "clinic_payment_pending";
        }

        // CORRECCIÓN: Usamos el `userProfile` y `user` del contexto que ya está suplantado si es el caso
        const appointmentData: NewAppointmentData & { paymentMethod: PaymentMethod, paymentReference?: string } = {
            patientUid: user.uid,
            patientName: userProfile.nombre || 'No especificado',
            patientLastName: userProfile.apellido || 'No especificado',
            patientEmail: user.email || 'No especificado',
            patientPhone: userProfile.telefono || 'No especificado',
            selectedDoctorId: doctor.id,
            doctorName: doctor.name,
            specialty: specialtyName,
            selectedCity: doctor.city,
            appointmentDate: Timestamp.fromDate(appointmentDate),
            consultationPrice: doctor.consultationPrice,
            consultationType: "presencial",
            status: appointmentStatus,
            paymentConfirmationNumber: paymentReference || "Pago en Consultorio",
            paymentMethod: paymentMethod,
        };

        const result = await createAppointment(appointmentData, paymentImage);

        if (result.success) {
            router.push('/dashboard/my-appointments');
        } else {
            setError(result.error || 'Ocurrió un error al crear la cita.');
            setIsLoading(false);
        }
    };

    if (!doctor || !specialtyName) {
        return (
            <div className="text-center p-8">
                <h1 className="text-2xl font-bold">Recurso no encontrado</h1>
                <p className="text-muted-foreground mt-2">El doctor o la especialidad que buscas no existe.</p>
                <Button asChild className="mt-4">
                    <Link href="/dashboard/schedule-appointment">Volver a empezar</Link>
                </Button>
            </div>
        );
    }
    
    const currentYear = new Date().getFullYear();

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto p-4">
            {/* Columna Izquierda: Resumen y Perfil */}
            <div className="lg:col-span-1 space-y-8">
                 <Card className="overflow-hidden shadow-lg">
                    <CardHeader>
                        <div className='flex items-center space-x-4'>
                            <Image
                                src={doctor.imageUrl}
                                alt={`Foto de ${doctor.name}`}
                                width={80}
                                height={80}
                                className="rounded-full border-4 border-primary/20"
                            />
                            <div>
                                <CardTitle className="text-2xl">{doctor.name}</CardTitle>
                                <CardDescription>{specialtyName}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                         <div className="border-t pt-4 space-y-3">
                            <h3 className="font-semibold text-base mb-3">Resumen de la Cita</h3>
                             <div className="flex items-center text-muted-foreground">
                                <CalendarIcon className="h-4 w-4 mr-3 flex-shrink-0" />
                                <p>{date ? format(date, "EEEE, d 'de' MMMM", { locale: es }) : 'Selecciona una fecha'}</p>
                            </div>
                            <div className="flex items-center text-muted-foreground">
                                <Clock className="h-4 w-4 mr-3 flex-shrink-0" />
                                <p>{selectedTime || 'Selecciona una hora'}</p>
                            </div>
                             <div className="flex items-center text-muted-foreground">
                                <Hospital className="h-4 w-4 mr-3 flex-shrink-0" />
                                <p>{doctor.clinicName}</p>
                            </div>
                             <div className="flex items-center text-muted-foreground">
                                <CreditCard className="h-4 w-4 mr-3 flex-shrink-0" />
                                <p>{paymentMethod || 'Selecciona forma de pago'}</p>
                            </div>
                         </div>
                    </CardContent>
                </Card>
            </div>

            {/* Columna Derecha: Agendamiento */}
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold">Agendar Consulta de Evaluación</h1>
                <p className="text-muted-foreground mt-1 mb-6">Completa los siguientes pasos para confirmar tu cita.</p>

                <div className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Paso 1: Elige una fecha</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md border p-0"
                                locale={es}
                                fromYear={currentYear - 1}
                                toYear={currentYear + 1}
                                captionLayout="dropdown-buttons"
                                defaultMonth={date}
                            />
                        </CardContent>
                    </Card>

                    <Card>
                         <CardHeader>
                            <CardTitle>Paso 2: Elige una hora</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                                {availableTimes.map(time => (
                                    <Button 
                                        key={time}
                                        variant={selectedTime === time ? "default" : "outline"}
                                        onClick={() => setSelectedTime(time)}
                                        className="py-6 text-base"
                                        disabled={!date}
                                    >
                                        {time}
                                    </Button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Paso 3: Elige tu forma de pago</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Button 
                                    variant={paymentMethod === 'CrediSalud' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('CrediSalud')}
                                    className="py-8 text-base flex-col h-auto"
                                >
                                    Pagar a CrediSalud
                                    <span className="font-normal text-xs mt-1">(Transferencia / Pago Móvil)</span>
                                </Button>
                                <Button 
                                    variant={paymentMethod === 'Consultorio' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('Consultorio')}
                                    className="py-8 text-base"
                                >
                                    Pagar en Consultorio
                                </Button>
                            </div>

                            {paymentMethod === 'CrediSalud' && (
                                <div className="p-4 border-t mt-4 space-y-4 pt-6">
                                    <h3 className="font-semibold text-lg">Instrucciones de Pago</h3>
                                    <div className="p-4 rounded-lg bg-secondary text-secondary-foreground">
                                        <p className="font-bold">Pago Móvil</p>
                                        <p>Banco: <span className="font-mono">Banesco</span></p>
                                        <p>CI: <span className="font-mono">V-15.763.269</span></p>
                                        <p>Teléfono: <span className="font-mono">0412-5509276</span></p>
                                        <p>Monto: <span className="font-mono">${doctor.consultationPrice.toFixed(2)}</span></p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="paymentReference">Número de Referencia</Label>
                                        <Input
                                            id="paymentReference"
                                            value={paymentReference}
                                            onChange={(e) => setPaymentReference(e.target.value)}
                                            placeholder="Ej: 0012345678"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="paymentImage">Adjuntar Comprobante (Opcional)</Label>
                                        <div className="flex items-center gap-4">
                                            <Input
                                                id="paymentImage"
                                                type="file"
                                                accept="image/*"
                                                onChange={(e) => setPaymentImage(e.target.files ? e.target.files[0] : null)}
                                                className="hidden"
                                            />
                                            <label
                                                htmlFor="paymentImage"
                                                className={cn(
                                                    buttonVariants({ variant: 'outline' }),
                                                    'cursor-pointer flex-grow'
                                                )}
                                                >
                                                <Upload className="h-4 w-4 mr-2"/>
                                                {paymentImage ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
                                            </label>
                                            {paymentImage && (
                                                <p className="text-sm text-muted-foreground truncate max-w-xs">{paymentImage.name}</p>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
                
                {error && <p className="text-destructive text-center mt-6 font-medium">{error}</p>}

                <div className="mt-8 text-center bg-background py-4 sticky bottom-0">
                    <Button 
                        size="lg" 
                        onClick={handleConfirmAppointment}
                        disabled={!date || !selectedTime || !paymentMethod || isLoading || !userProfile || (paymentMethod === 'CrediSalud' && !paymentReference)}
                        className="w-full max-w-sm py-6 text-lg"
                    >
                        {isLoading ? 'Confirmando Cita...' : `Confirmar por $${doctor.consultationPrice.toFixed(2)}`}
                    </Button>
                </div>
            </div>
        </div>
    );
}
