'use client'

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getDoctorById, getSpecialtyBySlug, SpecialtySlug } from '@/lib/doctors';
import { useAuth } from '@/context/AuthContext';
import { createAppointment, NewAppointmentData } from '@/lib/firebase/firestore'; // se usa NewAppointmentData con patientUid
import { Timestamp } from 'firebase/firestore';
import Link from 'next/link';
import Image from 'next/image';
import type { UserProfile } from '@/types';
import { Building, Star, CheckCircle } from 'lucide-react';
import { getUserProfile } from '@/lib/firebase/firestore';
import { Calendar } from '@/components/ui/calendar'; // Importamos el calendario
import { es } from 'date-fns/locale'; // Importamos el locale en español


// Horarios actualizados según el nuevo diseño
const availableTimes = ['15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];

type PaymentMethod = 'CrediSalud' | 'Consultorio';

export default function ScheduleAppointmentPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const specialtySlug = params.specialty as SpecialtySlug;
    const doctorId = params.doctor as string;

    const doctor = getDoctorById(doctorId);
    const specialtyName = getSpecialtyBySlug(specialtySlug);

    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            if (user?.uid) {
                const profile = await getUserProfile(user.uid);
                setUserProfile(profile);
            }
        };
        fetchProfile();
    }, [user]);

    const handleConfirmAppointment = async () => {
        if (!user || !userProfile || !date || !selectedTime || !doctor || !specialtyName || !paymentMethod) {
            setError('Por favor, completa todos los campos: fecha, hora y forma de pago.');
            return;
        }

        setIsLoading(true);
        setError(null);

        const appointmentDate = new Date(date);
        const [hours, minutes] = selectedTime.split(':').map(Number);
        appointmentDate.setHours(hours, minutes, 0, 0);

        const appointmentData: NewAppointmentData & { paymentMethod: PaymentMethod } = {
            patientUid: user.uid,
            patientName: userProfile.nombre || 'No especificado',
            patientLastName: userProfile.apellido || 'No especificado',
            patientEmail: user.email || 'No especificado',
            patientPhone: userProfile.telefono || 'No especificado',
            selectedDoctorId: doctor.id,
            doctorName: doctor.name,
            specialty: specialtyName, // Corregido para guardar el nombre en vez del slug
            selectedCity: doctor.city,
            appointmentDate: Timestamp.fromDate(appointmentDate),
            consultationPrice: doctor.consultationPrice,
            consultationType: "presencial",
            status: "programada", // Estado inicial más lógico
            paymentConfirmationNumber: paymentMethod === 'Consultorio' ? "Pago en Consultorio" : "Pendiente CrediSalud",
            paymentMethod: paymentMethod, // Nuevo campo
        };

        const result = await createAppointment(appointmentData);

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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto p-4">
            {/* Columna Izquierda: Perfil del Doctor */}
            <div className="lg:col-span-1">
                <Card className="overflow-hidden shadow-lg">
                    <CardContent className="p-0">
                        <div className="relative h-64 w-full">
                             <Image
                                src={doctor.imageUrl}
                                alt={`Foto de ${doctor.name}`}
                                layout="fill"
                                objectFit="cover"
                                objectPosition="top"
                            />
                        </div>
                        <div className="p-6">
                            <h2 className="text-2xl font-bold">{doctor.name}</h2>
                            <p className="text-md text-muted-foreground">{specialtyName}</p>
                            <div className="border-t my-4"></div>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-start">
                                    <Building className="h-4 w-4 mr-3 mt-1 flex-shrink-0 text-muted-foreground" />
                                    <div>
                                        <span className="font-semibold">{doctor.clinicName}</span>
                                        <p className="text-muted-foreground">{doctor.address}</p>
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <Star className="h-4 w-4 mr-3 flex-shrink-0 text-yellow-500" />
                                    <p><span className="font-semibold">{doctor.rating}</span> ({doctor.reviews} opiniones)</p>
                                </div>
                            </div>
                            <div className="border-t my-4"></div>
                            <h3 className="font-semibold mb-3">Credenciales</h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {doctor.credentials.map((cred, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckCircle className="h-4 w-4 mr-3 mt-1 flex-shrink-0 text-green-600" />
                                        <span>{cred}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Columna Derecha: Agendamiento */}
            <div className="lg:col-span-2">
                <h1 className="text-3xl font-bold">Agendar Consulta de Evaluación</h1>
                <p className="text-muted-foreground mt-1 mb-6">Selecciona una fecha y hora para tu consulta.</p>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold mb-2">1. Elige una fecha</h3>
                         <Card>
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={setDate}
                                className="rounded-md border p-0"
                                locale={es}
                                fromYear={currentYear - 5} // Permitir seleccionar hasta 5 años en el pasado
                                toYear={currentYear + 5}   // Permitir seleccionar hasta 5 años en el futuro
                                captionLayout="dropdown-buttons"
                                defaultMonth={date}
                            />
                        </Card>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-2">2. Elige una hora</h3>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {availableTimes.map(time => (
                                <Button 
                                    key={time}
                                    variant={selectedTime === time ? "default" : "outline"}
                                    onClick={() => setSelectedTime(time)}
                                    className="py-6 text-base"
                                    disabled={!date} // Deshabilitado si no hay fecha
                                >
                                    {time}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold mb-2">3. Forma de Pago</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Button 
                                variant={paymentMethod === 'CrediSalud' ? 'default' : 'outline'}
                                onClick={() => setPaymentMethod('CrediSalud')}
                                className="py-8 text-base flex-col h-auto"
                            >
                                Pagar con CrediSalud
                                <span className="font-normal text-xs mt-1">(Próximamente)</span>
                            </Button>
                            <Button 
                                variant={paymentMethod === 'Consultorio' ? 'default' : 'outline'}
                                onClick={() => setPaymentMethod('Consultorio')}
                                className="py-8 text-base"
                            >
                                Pagar en Consultorio
                            </Button>
                        </div>
                    </div>
                </div>
                
                {error && <p className="text-destructive text-center mt-6 font-medium">{error}</p>}

                <div className="mt-8 text-center">
                    <Button 
                        size="lg" 
                        onClick={handleConfirmAppointment}
                        disabled={!date || !selectedTime || !paymentMethod || isLoading || !userProfile}
                        className="w-full max-w-xs py-6 text-lg"
                    >
                        {isLoading ? 'Confirmando Cita...' : 'Confirmar Cita'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

    