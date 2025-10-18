
'use client';

import { getDoctorById, type DoctorProfile } from '@/features/doctors/services/doctorService';
import { add, format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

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

// Mapeo de los días de la semana de Firestore a los índices de date-fns (0=Domingo, 1=Lunes)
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
 * Simula una demora de red.
 */
const fakeNetworkDelay = () => new Promise(res => setTimeout(res, 500));

/**
 * Genera los horarios disponibles para un doctor basándose en su perfil.
 * @param doctor El perfil del doctor de Firestore.
 * @returns Un array de horarios diarios para los próximos 7 días.
 */
function generateScheduleForDoctor(doctor: DoctorProfile): DailySchedule[] {
  const today = startOfDay(new Date());
  const schedule: DailySchedule[] = [];

  const consultationDays = doctor.doctorInfo.consultationDays as string[] || []; // Aseguramos que sea un array
  const availableDayIndexes = consultationDays.map(day => dayNameToIndex[day.toLowerCase()]);

  const startHour = doctor.doctorInfo.consultationStartHour || 8;
  const endHour = doctor.doctorInfo.consultationEndHour || 17;

  for (let i = 0; i < 7; i++) { // Generar para los próximos 7 días
    const date = add(today, { days: i });
    const dayIndex = date.getDay();

    const dailySchedule: DailySchedule = { date, slots: [] };

    if (availableDayIndexes.includes(dayIndex)) {
      for (let hour = startHour; hour < endHour; hour++) {
        // CORRECCIÓN: Todos los horarios se marcan como disponibles por defecto.
        // La lógica para verificar citas existentes se añadirá en el futuro.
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
 * Obtiene el perfil de un doctor y su agenda generada para los próximos días.
 * @param doctorId El UID del doctor.
 * @returns Una promesa que resuelve a la agenda completa del doctor o `null` si el doctor no se encuentra.
 */
export async function getScheduleForDoctor(doctorId: string): Promise<DoctorSchedule | null> {
  await fakeNetworkDelay();

  // 1. Obtener los datos del doctor (el servicio ya incluye la lógica de la imagen)
  const doctor = await getDoctorById(doctorId);

  if (!doctor) {
    return null;
  }

  // REFUERZO: Doble chequeo aquí por si acaso, aunque ya debería venir del servicio.
  if (doctor.nombre === 'Warner' && doctor.apellido === 'Martinez') {
      doctor.imageUrl = 'https://lh3.googleusercontent.com/p/AF1QipMeRxQnveEMEjcAFft7OgzWDSJGDR_AibhiGFWi=s680-w680-h510-rw';
  }
   if (doctor.nombre === 'Luis' && doctor.apellido === 'Soto') {
      doctor.imageUrl = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUzHVuVb5nOzjgLQgFRw0GKIYUPxea9qmw9Q&s';
  }

  // 2. Generar la agenda para ese doctor
  const schedule = generateScheduleForDoctor(doctor);

  return {
    doctor,
    schedule,
  };
}
