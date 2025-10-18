'use client';

import React, { useState, useEffect } from 'react';
import { DayPicker, Matcher } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { es } from 'date-fns/locale';
import { format, startOfDay } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Clock, Loader2 } from 'lucide-react';

// REAL DATA SERVICES
import { getDoctorsBySpecialty, DoctorProfile } from '@/features/doctors/services/doctorService';
import { getScheduleForDoctor, DailySchedule, TimeSlot } from '@/features/schedules/services/scheduleService';
import { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface DoctorAndScheduleSelectorProps {
  specialtyId: string;
  cityId: string;
  onScheduleSelect: (details: { doctor: DoctorProfile; date: Date; slot: TimeSlot } | null) => void;
}

export const DoctorAndScheduleSelector = ({ specialtyId, cityId, onScheduleSelect }: DoctorAndScheduleSelectorProps) => {
  // State for data and loading
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true);
  const [doctorSchedule, setDoctorSchedule] = useState<DailySchedule[] | null>(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  
  // State for user selection
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [currentDaySlots, setCurrentDaySlots] = useState<TimeSlot[]>([]);

  // 1. Fetch and filter doctors based on specialty and city
  useEffect(() => {
    const fetchAndFilterDoctors = async () => {
      if (!specialtyId) return;
      try {
        setIsLoadingDoctors(true);
        const { doctors: allDoctors } = await getDoctorsBySpecialty(specialtyId as SpecialtySlug);
        const filtered = allDoctors.filter(doc => doc.doctorInfo.clinicAddress === cityId);
        setDoctors(filtered);
      } catch (error) {
        console.error("Failed to fetch or filter doctors:", error);
        setDoctors([]);
      } finally {
        setIsLoadingDoctors(false);
      }
    };
    fetchAndFilterDoctors();
    // Reset selections when inputs change
    setSelectedDoctor(null);
    setDoctorSchedule(null);
  }, [specialtyId, cityId]);

  // 2. Fetch schedule when a doctor is selected
  const handleDoctorSelect = async (doctor: DoctorProfile) => {
    setSelectedDoctor(doctor);
    setSelectedDay(undefined);
    setSelectedSlot(null);
    setCurrentDaySlots([]);
    onScheduleSelect(null);
    try {
      setIsLoadingSchedule(true);
      const scheduleData = await getScheduleForDoctor(doctor.id);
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

  if (isLoadingDoctors) return <LoadingIndicator text="Buscando doctores..." />;

  if (doctors.length === 0 && !isLoadingDoctors) {
      return (
          <div className="p-6 border rounded-lg shadow-sm bg-white text-center">
              <h3 className="text-lg font-semibold text-gray-800">3. Escoge fecha y hora</h3>
              <p className="text-gray-500 mt-2">No se encontraron doctores para la selección actual.</p>
          </div>
      );
  }

  // Days the doctor is NOT available, for disabling them in the calendar
  const disabledDays: Matcher[] = doctorSchedule ? [
      (day: Date) => {
          const dayStart = startOfDay(day);
          const scheduleForDay = doctorSchedule.find(d => startOfDay(d.date).getTime() === dayStart.getTime());
          // Disable if there's no schedule for the day OR if all slots are unavailable
          return !scheduleForDay || scheduleForDay.slots.every(slot => !slot.isAvailable);
      }
  ] : [{ before: new Date() }];

  return (
    <div className="p-6 border rounded-lg shadow-sm bg-white space-y-6">
        <h3 className="text-lg font-semibold text-gray-800">3. Escoge fecha y hora</h3>

        {/* Stage 1: Doctor List */}
        {!selectedDoctor && <DoctorList doctors={doctors} onSelect={handleDoctorSelect} />}
        
        {/* Stage 2: Schedule for Selected Doctor */}
        {selectedDoctor && (
            <div>
                <Button variant="outline" size="sm" onClick={() => setSelectedDoctor(null)} className='mb-4'>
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

const DoctorList = ({ doctors, onSelect }: { doctors: DoctorProfile[], onSelect: (doc: DoctorProfile) => void }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
        {doctors.map(doctor => (
            <Card key={doctor.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onSelect(doctor)}>
                <CardContent className="flex items-center p-4 gap-4">
                    <Image src={doctor.imageUrl || '/logo.png'} alt={`${doctor.nombre} ${doctor.apellido}`} width={60} height={60} className="rounded-full bg-gray-200" />
                    <div>
                        <p className="font-semibold text-md">{`${doctor.nombre} ${doctor.apellido}`}</p>
                        <p className="text-sm text-gray-500">{doctor.doctorInfo.specialty}</p>
                    </div>
                </CardContent>
            </Card>
        ))}
    </div>
);

const ScheduleView = ({ doctor, selectedDay, onDaySelect, disabledDays, slots, selectedSlot, onSlotSelect }: any) => (
    <div className="flex flex-col md:flex-row gap-8 animate-fade-in">
        <div className="flex-shrink-0">
            <p className='text-center font-semibold mb-2'>{`Dr. ${doctor.nombre} ${doctor.apellido}`}</p>
            <DayPicker
                mode="single"
                selected={selectedDay}
                onSelect={onDaySelect}
                locale={es}
                className="rounded-md border w-full sm:w-auto"
                disabled={disabledDays}
                fromMonth={new Date()}
                toMonth={new Date(new Date().setMonth(new Date().getMonth() + 1))} // Limit to next month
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
