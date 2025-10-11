'use client'

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { getDoctorById, getSpecialtyBySlug, SpecialtySlug } from '@/lib/doctors';
import { es } from 'date-fns/locale';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { collection, addDoc, Timestamp, doc, runTransaction } from 'firebase/firestore';

const availableTimes = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM',
];

export default function ScheduleTimePage() {
    const params = useParams();
    const router = useRouter();
    const { user, userProfile } = useAuth();
    const specialtySlug = params.specialty as SpecialtySlug;
    const doctorId = Number(params.doctor);

    const doctor = getDoctorById(doctorId);
    const specialtyName = getSpecialtyBySlug(specialtySlug);

    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirmAppointment = async () => {
        if (!user || !userProfile) {
            setError('Debes iniciar sesión para agendar una cita.');
            return;
        }
        if (!date || !selectedTime || !doctor || !specialtyName) {
            setError('Por favor, asegúrate de que todos los datos estén seleccionados.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const appointmentDate = new Date(date);
            const [time, period] = selectedTime.split(' ');
            let [hours, minutes] = time.split(':').map(Number);

            if (period === 'PM' && hours !== 12) {
                hours += 12;
            }
            if (period === 'AM' && hours === 12) {
                hours = 0;
            }

            appointmentDate.setHours(hours, minutes, 0, 0);

            // Iniciar transacción para asegurar consistencia
            await runTransaction(db, async (transaction) => {
              // 1. Guardar la cita
              const appointmentRef = doc(collection(db, 'appointments'));
              transaction.set(appointmentRef, {
                  patientId: user.uid,
                  doctorId: doctor.id,
                  doctorName: doctor.name,
                  specialty: specialtyName,
                  appointmentTimestamp: Timestamp.fromDate(appointmentDate),
                  status: 'programada',
                  createdAt: Timestamp.now(),
              });

              // 2. Actualizar el Credi-Pulso del usuario
              const profileRef = doc(db, 'profiles', user.uid);
              const currentPulse = userProfile.crediPulse || 0;
              transaction.update(profileRef, { crediPulse: currentPulse + 10 });
            });
            
            router.push('/dashboard/my-appointments');

        } catch (err) {
            console.error("Error al guardar la cita: ", err);
            setError('No se pudo agendar la cita. Por favor, intenta de nuevo.');
            setIsLoading(false);
        }
    };
    
    if (!doctor || !specialtyName) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8">
                <h1 className="text-2xl font-bold">Doctor o especialidad no encontrados</h1>
                <Button asChild className="mt-4">
                    <Link href="/dashboard/schedule-appointment">Volver a empezar</Link>
                </Button>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold">Agendar con {doctor.name}</h1>
                <p className="text-muted-foreground mt-2">Paso 3: Elige fecha y hora</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                <Card>
                    <CardContent className="p-2">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="rounded-md"
                            locale={es}
                            disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                        />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Horarios Disponibles</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-3 gap-2">
                            {availableTimes.map(time => (
                                <Button 
                                    key={time}
                                    variant={selectedTime === time ? "default" : "outline"}
                                    onClick={() => setSelectedTime(time)}
                                >
                                    {time}
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {error && <p className="text-destructive text-center mt-4">{error}</p>}

            <div className="mt-8 flex justify-center">
                <Button 
                    size="lg" 
                    onClick={handleConfirmAppointment}
                    disabled={!date || !selectedTime || isLoading}
                >
                    {isLoading ? 'Confirmando...' : 'Confirmar Cita'}
                </Button>
            </div>
        </div>
    );
}
