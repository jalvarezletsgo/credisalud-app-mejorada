'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar as CalendarIcon, Clock, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getScheduleForDoctor, type DoctorSchedule, type TimeSlot } from '../services/scheduleService';
import { getUserProfileById } from '@/features/user/services/userService';
import type { DoctorProfileForClient } from '@/app/dashboard/book-appointment/components/doctor-and-schedule-selector';
import { format, isSameDay, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';

interface DoctorScheduleProps {
  doctorId: string;
}

type Status = 'loading' | 'error' | 'success' | 'notFound';

export function DoctorSchedule({ doctorId }: DoctorScheduleProps) {
  const [status, setStatus] = useState<Status>('loading');
  const [scheduleData, setScheduleData] = useState<DoctorSchedule | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date>(startOfDay(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const fetchSchedule = async () => {
      setStatus('loading');
      try {
        const userProfile = await getUserProfileById(doctorId);

        if (!userProfile || userProfile.role !== 'doctor' || !userProfile.doctorInfo) {
          setStatus(userProfile ? 'error' : 'notFound');
          return;
        }

        // Transformar UserProfile en DoctorProfileForClient
        const doctorProfileForClient: DoctorProfileForClient = {
          id: userProfile.id,
          nombre: userProfile.nombre || 'Doctor sin nombre',
          apellido: userProfile.apellido || '',
          imageUrl: userProfile.imageUrl ?? null,
          city: userProfile.doctorInfo.city || 'Ciudad no especificada',
          doctorInfo: {
            specialty: userProfile.doctorInfo.specialty || 'Especialidad no definida',
            consultationPrice: userProfile.doctorInfo.consultationPrice || 0,
            clinicAddress: userProfile.doctorInfo.clinicAddress,
            consultationDays: userProfile.doctorInfo.consultationDays || [],
            consultationStartHour: userProfile.doctorInfo.consultationStartHour || 8,
            consultationEndHour: userProfile.doctorInfo.consultationEndHour || 17,
          },
        };

        const data = await getScheduleForDoctor(doctorProfileForClient);
        
        if (data) {
          setScheduleData(data);
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch (error) {
        console.error("Error al obtener y procesar la agenda del doctor:", error);
        setStatus('error');
      }
    };
    fetchSchedule();
  }, [doctorId]);


  if (status === 'loading') return <ScheduleSkeleton />;
  if (status === 'error') return <ErrorMessage />;
  if (status === 'notFound') return <NotFoundMessage />;

  if (status === 'success' && scheduleData) {
    const { doctor, schedule } = scheduleData;
    const imageUrl = imageError || !doctor.imageUrl || doctor.imageUrl.includes('placeholder')
        ? 'https://picsum.photos/seed/doctor-fallback-schedule/128/128'
        : doctor.imageUrl;

    const availableSlotsForSelectedDay = schedule.find(day => isSameDay(day.date, selectedDay))?.slots || [];

    return (
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <header className="flex flex-col md:flex-row items-center gap-6 mb-8">
           <Image
            src={imageUrl}
            alt={`Foto de ${doctor.nombre}`}
            width={128}
            height={128}
            className="rounded-full border-4 border-primary/20 object-cover shadow-lg"
            onError={() => setImageError(true)}
          />
          <div>
            <h1 className="text-3xl font-bold">{`${doctor.nombre} ${doctor.apellido}`}</h1>
            <p className="text-xl text-muted-foreground">{doctor.doctorInfo.specialty}</p>
            <div className="flex items-center text-muted-foreground mt-2">
              <MapPin className="h-4 w-4 mr-2" />
              <span>{doctor.doctorInfo.clinicAddress}</span>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
          <div className="flex justify-center">
             <DayPicker
                mode="single"
                selected={selectedDay}
                onSelect={(day) => day && setSelectedDay(startOfDay(day))}
                locale={es}
                modifiers={{
                  available: schedule.filter(d => d.slots.length > 0).map(d => d.date),
                }}
                modifiersStyles={{
                  available: { fontWeight: 'bold', color: '#2563eb' },
                }}
              />
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-4 text-center md:text-left">
              Horarios para el {format(selectedDay, "d 'de' MMMM", { locale: es })}
            </h2>
            {availableSlotsForSelectedDay.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {availableSlotsForSelectedDay.map(slot => (
                  <Button
                    key={slot.time.toISOString()}
                    variant={selectedSlot?.time === slot.time ? 'default' : (slot.isAvailable ? 'outline' : 'secondary')}
                    disabled={!slot.isAvailable}
                    onClick={() => setSelectedSlot(slot)}
                    className="text-sm"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    {format(slot.time, 'HH:mm')}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-center md:text-left text-muted-foreground">No hay horarios disponibles para este día.</p>
            )}

            {selectedSlot && isSameDay(selectedSlot.time, selectedDay) && (
              <footer className="mt-8 p-4 bg-background border rounded-lg shadow-sm text-center">
                  <p className="text-lg font-semibold">Cita seleccionada:</p>
                  <p className="text-primary text-xl capitalize">{format(selectedSlot.time, "EEEE, d 'de' MMMM 'a las' HH:mm", { locale: es })}</p>
                  <Button size="lg" className="mt-4">
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Confirmar Cita
                  </Button>
              </footer>
            )}
          </div>
        </main>
      </div>
    );
  }

  return null;
}

const ScheduleSkeleton = () => (
  <div className="max-w-4xl mx-auto p-6">
    <header className="flex items-center gap-6 mb-8">
      <Skeleton className="h-32 w-32 rounded-full" />
      <div className="space-y-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-5 w-72" />
      </div>
    </header>
    <main>
      <Skeleton className="h-8 w-56 mx-auto mb-6" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  </div>
);

const ErrorMessage = () => (
  <div className="flex flex-col items-center justify-center text-center py-10">
    <AlertCircle className="h-12 w-12 text-destructive" />
    <h2 className="mt-4 text-xl font-semibold">Error al cargar la agenda</h2>
    <p className="text-muted-foreground mt-2">Hubo un problema al obtener los datos. Por favor, intenta de nuevo.</p>
  </div>
);

const NotFoundMessage = () => (
  <div className="flex flex-col items-center justify-center text-center py-10">
    <AlertCircle className="h-12 w-12 text-yellow-500" />
    <h2 className="mt-4 text-xl font-semibold">Doctor no encontrado</h2>
    <p className="text-muted-foreground mt-2">No pudimos encontrar el perfil del doctor que estás buscando.</p>
    <Button asChild className="mt-4">
        <Link href="/dashboard/schedule-appointment">Elegir otro doctor</Link>
    </Button>
  </div>
);
