
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

// Importa los tipos de datos que necesitamos de otros servicios
import { type DoctorProfile } from '@/features/doctors/services/doctorService';
import { type TimeSlot } from '@/features/schedules/services/scheduleService';
import { type UserProfile } from '@/types'; // Suponiendo que UserProfile está en types/index.ts

/**
 * Define la estructura de los datos necesarios para crear una nueva cita.
 * Esto es lo que la interfaz de usuario debe recopilar y enviar a esta función.
 */
export interface NewAppointmentData {
  doctor: DoctorProfile;
  date: Date;
  slot: TimeSlot;
  specialtyId: string;
  cityId: string;
  consultationType: string;
  paymentMethod: string; 
  patient: UserProfile; // Información completa del usuario que agenda
}

/**
 * Guarda una nueva cita en la colección 'appointments' de Firestore.
 * 
 * @param data - Un objeto que contiene toda la información de la cita recopilada.
 * @returns El ID del documento de la cita recién creada.
 * @throws Si ocurre un error al escribir en la base de datos.
 */
export async function createAppointment(data: NewAppointmentData): Promise<string> {
  const { doctor, date, slot, cityId, consultationType, paymentMethod, patient } = data;

  // Determina el estado inicial y el precio basado en el método de pago.
  let status: string;
  let price: number;

  if (paymentMethod === 'referido') {
    status = 'programada'; // El referido del doctor no requiere pago previo.
    price = 0;
  } else if (paymentMethod === 'efectivo') {
    status = 'clinic_payment_pending'; // Pendiente de pago en el consultorio.
    price = doctor.doctorInfo.consultationPrice;
  } else {
    status = 'programada'; // Se asume que Pago Móvil/otros se validarán, por ahora se programa.
    price = doctor.doctorInfo.consultationPrice;
  }

  try {
    const appointmentsCollection = collection(db, 'appointments');

    // Construye el objeto de la cita que se guardará en Firestore.
    const appointmentDoc = await addDoc(appointmentsCollection, {
      appointmentDate: Timestamp.fromDate(slot.time), // La fecha y hora exacta del turno
      consultationPrice: price,
      consultationType: consultationType,
      createdAt: serverTimestamp(), // Fecha de creación en el servidor
      doctorName: `${doctor.nombre} ${doctor.apellido}`,
      doctorId: doctor.id, // Guardamos el ID del doctor
      patientEmail: patient.email,
      patientLastName: patient.apellido || '',
      patientName: patient.nombre || '',
      patientUid: patient.uid,
      selectedCity: cityId,
      specialty: doctor.doctorInfo.specialty,
      status: status,
      // Campos para la lógica de pago que se llenarán más adelante
      paymentConfirmationNumber: null,
      paymentImageUrl: null,
    });

    console.log('Cita creada con éxito con el ID:', appointmentDoc.id);
    return appointmentDoc.id;

  } catch (error) {
    console.error("Error al crear la cita en Firestore:", error);
    // En una aplicación real, podrías querer manejar este error de forma más específica
    // (por ejemplo, notificando al usuario que intente de nuevo).
    throw new Error('No se pudo guardar la cita en la base de datos.');
  }
}
