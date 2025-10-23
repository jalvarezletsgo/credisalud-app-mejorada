'use client';

import type { DoctorProfileForClient as DoctorProfile } from '@/app/dashboard/book-appointment/components/doctor-and-schedule-selector';
import { add } from 'date-fns';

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

const dayNameToIndex: { [key: string]: number } = {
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
 * @param doctor El perfil completo del doctor.
 * @returns Un array de horarios diarios para los próximos 7 días.
 */
function generateScheduleForDoctor(doctor: DoctorProfile): DailySchedule[] {
  const today = new Date();
  const schedule: DailySchedule[] = [];
  
  // Lógica de simulación: por ahora, generamos un horario fijo para todos.
  // En el futuro, esto leería `doctor.doctorInfo.consultationDays`, etc.
  const consultationDays = [1, 2, 3, 4, 5]; // Lunes a Viernes
  const startHour = 8;
  const endHour = 17;

  for (let i = 0; i < 7; i++) {
    const date = add(today, { days: i });
    const dayIndex = date.getDay();

    const dailySchedule: DailySchedule = { date, slots: [] };

    if (consultationDays.includes(dayIndex)) {
      for (let hour = startHour; hour < endHour; hour++) {
        dailySchedule.slots.push({
          time: add(date, { hours: hour }),
          isAvailable: true, // Por ahora, todos disponibles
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
 * @param doctor El objeto completo del perfil del doctor.
 * @returns Una promesa que resuelve a la agenda completa del doctor.
 */
export async function getScheduleForDoctor(doctor: DoctorProfile): Promise<DoctorSchedule> {
  // Ya no necesitamos buscar al doctor por ID, ya lo tenemos.
  const schedule = generateScheduleForDoctor(doctor);
  return { doctor, schedule };
}
