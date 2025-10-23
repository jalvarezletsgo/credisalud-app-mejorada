'use client';

import React, { useState, useEffect } from 'react';
import { DayPicker, type Matcher } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { es } from 'date-fns/locale';
import { format, startOfDay } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Clock, Loader2, User, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

import { getScheduleForDoctor, type DailySchedule, type TimeSlot } from '@/features/schedules/services/scheduleService';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';
import type { UserProfile, DayOfWeek } from '@/types';


// La información del doctor que se expone al cliente es un subconjunto seguro.
export interface DoctorProfileForClient {
  id: string;
  nombre: string;
  apellido: string;
  imageUrl: string | null;
  city: string; 
  doctorInfo: {
      specialty: string;
      consultationPrice: number;
      clinicAddress?: string;
      consultationDays: readonly DayOfWeek[];
      consultationStartHour: number;
      consultationEndHour: number;
  };
}


interface DoctorAndScheduleSelectorProps {
  specialtyId: string;
  cityId: string;
  onScheduleSelect: (details: { doctor: DoctorProfileForClient; date: Date; slot: TimeSlot } | null) => void;
}

export const DoctorAndScheduleSelector = ({ specialtyId, cityId, onScheduleSelect }: DoctorAndScheduleSelectorProps) => {
  // State for data and loading
  const [doctors, setDoctors] = useState<DoctorProfileForClient[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [doctorSchedule, setDoctorSchedule] = useState<DailySchedule[] | null>(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  
  // State for user selection
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfileForClient | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [currentDaySlots, setCurrentDaySlots] = useState<TimeSlot[]>([]);

  // 1. Fetch and filter doctors based on specialty and city
  useEffect(() => {
    if (!specialtyId || !cityId) {
        setDoctors([]);
        return;
    }
    
    setIsLoadingDoctors(true);

    const q = query(
      collection(db, 'profiles'),
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialtySlug', '==', specialtyId),
      where('doctorInfo.city', '==', cityId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedDoctors: DoctorProfileForClient[] = snapshot.docs.map(doc => {
            const data = doc.data() as UserProfile;
            return {
                id: doc.id,
                nombre: data.nombre || '',
                apellido: data.apellido || '',
                imageUrl: data.imageUrl || `https://picsum.photos/seed/${doc.id}/100/100`,
                city: data.doctorInfo?.city || 'N/A',
                doctorInfo: {
                    specialty: data.doctorInfo?.specialty || 'N/A',
                    consultationPrice: Number(data.doctorInfo?.consultationPrice) || 0,
                    clinicAddress: data.doctorInfo?.clinicAddress || 'N/A',
                    consultationDays: data.doctorInfo?.consultationDays || [],
                    consultationStartHour: Number(data.doctorInfo?.consultationStartHour) || 8,
                    consultationEndHour: Number(data.doctorInfo?.consultationEndHour) || 17,
                },
            };
        });

      setDoctors(fetchedDoctors);
      setIsLoadingDoctors(false);
    }, (error) => {
      console.error("Failed to fetch doctors:", error);
      setDoctors([]);
      setIsLoadingDoctors(false);
    });
    
    // Reset selections when inputs change
    setSelectedDoctor(null);
    setDoctorSchedule(null);
    onScheduleSelect(null);

    return () => unsubscribe();

  }, [specialtyId, cityId, onScheduleSelect]);

  // 2. Fetch schedule when a doctor is selected
  const handleDoctorSelect = async (doctor: DoctorProfileForClient) => {
    setSelectedDoctor(doctor);
    setSelectedDay(undefined);
    setSelectedSlot(null);
    setCurrentDaySlots([]);
    onScheduleSelect(null);
    try {
      setIsLoadingSchedule(true);
      const scheduleData = await getScheduleForDoctor(doctor);
      setDoctorSchedule(scheduleData?.schedule || []);
    } catch (error) {
      console.error("Failed to fetch schedule:", error);
      setDoctorSchedule([]);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  // 3. Update available slots when a day is selected
  useEffect(() => {
    if (!selectedDay || !doctorSchedule) {
      setCurrentDaySlots([]);
      return;
    };
    const dayStart = startOfDay(selectedDay);
    const scheduleForDay = doctorSchedule.find(d => startOfDay(d.date).getTime() === dayStart.getTime());
    setCurrentDaySlots(scheduleForDay?.slots || []);
    setSelectedSlot(null); // Reset slot selection
    onScheduleSelect(null);
  }, [selectedDay, doctorSchedule, onScheduleSelect]);

  // 4. Handle slot selection and notify parent
  const handleSlotSelect = (slot: TimeSlot) => {
    if (!slot.isAvailable) return;
    setSelectedSlot(slot);
    if (selectedDoctor && selectedDay) {
        onScheduleSelect({ doctor: selectedDoctor, date: selectedDay, slot });
    }
  };

  // --- RENDER LOGIC ---

  const dayNameToIndex: Record<DayOfWeek, number> = {
    sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
  };
  
  const workingDaysIndexes = selectedDoctor?.doctorInfo.consultationDays?.map(day => dayNameToIndex[day]) || [];

  const disabledDays: Matcher[] = [
    { before: new Date() },
    { dayOfWeek: [0, 1, 2, 3, 4, 5, 6].filter(dayIndex => !workingDaysIndexes.includes(dayIndex)) }
  ];


  return (
    <div className="p-6 border rounded-lg shadow-sm bg-white space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">3. Elige tu Doctor, fecha y hora</h3>
        
        {isLoadingDoctors ? (
            <LoadingIndicator text="Buscando doctores disponibles..." />
        ) : doctors.length > 0 ? (
            <>
                {/* Stage 1: Doctor Card List */}
                {!selectedDoctor && <DoctorCardList doctors={doctors} onSelect={handleDoctorSelect} />}
                
                {/* Stage 2: Schedule for Selected Doctor */}
                {selectedDoctor && (
                    <div>
                        <Button variant="link" onClick={() => { setSelectedDoctor(null); onScheduleSelect(null); }} className='mb-4 px-0'>
                            &larr; Cambiar de Doctor
                        </Button>
                        {isLoadingSchedule 
                            ? <LoadingIndicator text="Cargando agenda del doctor..." />
                            : <ScheduleView 
                                doctor={selectedDoctor}
                                selectedDay={selectedDay}
                                onDaySelect={setSelectedDay}
                                disabledDays={disabledDays}
                                slots={currentDaySlots}
                                selectedSlot={selectedSlot}
                                onSlotSelect={handleSlotSelect}
                              />
                        }
                    </div>
                )}
            </>
        ) : (
             <div className="text-center py-6">
                <User className="mx-auto h-10 w-10 text-gray-400" />
                <p className="mt-3 text-gray-500">No hay doctores disponibles para esta ciudad y especialidad.</p>
            </div>
        )}
    </div>
  );
};

// --- Sub-components for cleaner structure ---

const LoadingIndicator = ({ text }: { text: string }) => (
    <div className="flex items-center justify-center min-h-[150px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="ml-3 text-gray-600 font-semibold">{text}</p>
    </div>
);

const DoctorCard = ({ doctor, onSelect }: { doctor: DoctorProfileForClient, onSelect: () => void }) => {
    const [imageError, setImageError] = useState(false);
    const imageSrc = imageError || !doctor.imageUrl ? 'https://picsum.photos/seed/doctor-fallback/80/80' : doctor.imageUrl;

    return (
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onSelect}>
            <CardContent className="flex p-4 gap-4">
                <Image 
                    src={imageSrc} 
                    alt={`${doctor.nombre} ${doctor.apellido}`} 
                    width={80} 
                    height={80} 
                    className="rounded-lg bg-gray-200 object-cover"
                    onError={() => setImageError(true)}
                />
                <div className="flex-grow">
                    <p className="font-bold text-md">{`${doctor.nombre} ${doctor.apellido}`}</p>
                    <p className="text-sm text-gray-500">{doctor.doctorInfo.specialty}</p>
                    <div className="flex items-center gap-1 mt-2 text-amber-500">
                        <Star className="h-4 w-4 fill-amber-500" />
                        <span className="font-bold text-sm">4.9</span>
                        <span className="text-xs text-gray-400">(100+ evaluaciones)</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};


const DoctorCardList = ({ doctors, onSelect }: { doctors: DoctorProfileForClient[], onSelect: (doc: DoctorProfileForClient) => void }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
        {doctors.map(doctor => (
            <DoctorCard key={doctor.id} doctor={doctor} onSelect={() => onSelect(doctor)} />
        ))}
    </div>
);

const ScheduleView = ({ doctor, selectedDay, onDaySelect, disabledDays, slots, selectedSlot, onSlotSelect }: any) => (
    <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
        <div className="flex-shrink-0 flex flex-col items-center">
            <p className='text-center font-semibold mb-2'>{`Dr. ${doctor.nombre} ${doctor.apellido}`}</p>
            <DayPicker
                mode="single"
                selected={selectedDay}
                onSelect={onDaySelect}
                locale={es}
                className="rounded-md border"
                disabled={disabledDays}
                fromMonth={new Date()}
                toMonth={new Date(new Date().setMonth(new Date().getMonth() + 2))}
            />
        </div>
        <div className="flex-grow min-w-0">
            <h4 className="font-semibold mb-2">
                Horarios para {selectedDay ? format(selectedDay, "d 'de' MMMM", { locale: es }) : <span className='text-gray-500'>Selecciona un día</span>}
            </h4>
            {selectedDay && (
                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {slots.length > 0 ? slots.map((slot: TimeSlot) => (
                        <Button 
                            key={slot.time.toISOString()}
                            variant={selectedSlot?.time === slot.time ? 'default' : slot.isAvailable ? 'outline' : 'secondary'}
                            disabled={!slot.isAvailable}
                            onClick={() => onSlotSelect(slot)}
                            className='flex items-center justify-center text-sm'
                        >
                            <Clock className="h-3 w-3 mr-1.5" />
                            {format(new Date(slot.time), 'HH:mm')}
                        </Button>
                    )) : (
                        <p className='text-sm text-gray-500 col-span-full'>No hay horarios disponibles para este día.</p>
                    )}
                </div>
            )}
        </div>
    </div>
);
