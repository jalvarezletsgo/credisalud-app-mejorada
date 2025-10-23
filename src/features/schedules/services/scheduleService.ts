'use client';

import type { DoctorProfileForClient as DoctorProfile } from '@/app/dashboard/book-appointment/components/doctor-and-schedule-selector';
import { add, startOfDay } from 'date-fns';
import type { DayOfWeek } from '@/types';

// --- Tipos de Datos ---

export interface TimeSlot {
  time: Date;
  isAvailable: boolean;
}

export interface DailySchedule {
  date: Date;
  slots: TimeSlot[];
}

export interface DoctorSchedule {
  doctor: DoctorProfile;
  schedule: DailySchedule[];
}

// --- Lógica de Generación de Horarios ---

const dayNameToIndex: Record<DayOfWeek, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

/**
 * Genera los horarios disponibles para un doctor basándose en su perfil.
 * @param doctor El perfil del doctor que contiene la información de la agenda.
 * @returns Un array de horarios diarios para los próximos 7 días.
 */
function generateScheduleForDoctor(doctor: DoctorProfile): DailySchedule[] {
  const today = startOfDay(new Date());
  const schedule: DailySchedule[] = [];

  // *** LA CORRECCIÓN CRÍTICA ESTÁ AQUÍ ***
  // Leemos los datos directamente desde `doctor.doctorInfo`, que es la estructura correcta
  // que nos llega desde la base de datos.
  const consultationDays: readonly DayOfWeek[] = (doctor as any).doctorInfo?.consultationDays || [];
  const startHour = (doctor as any).doctorInfo?.consultationStartHour || 8;
  const endHour = (doctor as any).doctorInfo?.consultationEndHour || 17;

  const availableDayIndexes = consultationDays.map(day => dayNameToIndex[day]);
  
  for (let i = 0; i < 7; i++) { // Generar para los próximos 7 días
    const date = add(today, { days: i });
    const dayIndex = date.getDay();

    const dailySchedule: DailySchedule = { date, slots: [] };

    if (availableDayIndexes.includes(dayIndex)) {
      for (let hour = startHour; hour < endHour; hour++) {
        // En un futuro, aquí se consultaría la colección de citas para marcar horarios como no disponibles.
        const isAvailable = true; 
        dailySchedule.slots.push({
          time: add(date, { hours: hour }),
          isAvailable,
        });
      }
    }
    schedule.push(dailySchedule);
  }

  return schedule;
}


// --- Función Principal del Servicio ---

/**
 * Construye la agenda completa para un doctor dado.
 * @param doctor El objeto del perfil del doctor.
 * @returns Una promesa que resuelve a la agenda completa del doctor.
 */
export async function getScheduleForDoctor(doctor: DoctorProfile): Promise<DoctorSchedule> {
  const schedule = generateScheduleForDoctor(doctor);
  return { doctor, schedule };
}
