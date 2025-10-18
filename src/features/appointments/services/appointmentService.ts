
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail } from '@/app/dashboard/admin/user-management/actions'; // IMPORTAMOS LA NUEVA FUNCIÓN

// Importa los tipos de datos que necesitamos de otros servicios
import { type DoctorProfile } from '@/features/doctors/services/doctorService';
import { type TimeSlot } from '@/features/schedules/services/scheduleService';
import { type UserProfile } from '@/types'; 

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
 * Guarda una nueva cita en la colección 'appointments' de Firestore, envía un correo de confirmación y la sincroniza con Google Calendar.
 * 
 * @param data - Un objeto que contiene toda la información de la cita recopilada.
 * @returns El ID del documento de la cita recién creada.
 * @throws Si ocurre un error al escribir en la base de datos o al enviar el correo.
 */
export async function createAppointment(data: NewAppointmentData): Promise<string> {
  const { doctor, date, slot, cityId, consultationType, paymentMethod, patient } = data;

  // Determina el estado inicial y el precio basado en el método de pago.
  let status: string;
  const price = doctor.doctorInfo.consultationPrice || 0;

  if (paymentMethod === 'referido') {
    status = 'programada';
  } else if (paymentMethod === 'efectivo') {
    status = 'clinic_payment_pending';
  } else {
    status = 'programada';
  }
  
  const patientFullName = `${patient.nombre || ''} ${patient.apellido || ''}`.trim() || patient.email?.split('@')[0] || 'Paciente Sin Nombre';

  // --- 1. PREPARAR DATOS ---
  // Construye el objeto de la cita que se guardará en Firestore.
  const newAppointmentDataForFirestore = {
    appointmentDate: Timestamp.fromDate(slot.time),
    consultationPrice: price,
    consultationType: consultationType,
    createdAt: serverTimestamp(),
    doctorName: `${doctor.nombre} ${doctor.apellido}`,
    doctorId: doctor.id,
    patientEmail: patient.email,
    patientName: patientFullName,
    patientUid: patient.uid,
    patientPhone: patient.telefono || '',
    selectedCity: cityId,
    specialty: doctor.doctorInfo.specialty,
    status: status,
    paymentConfirmationNumber: null,
    paymentImageUrl: null,
  };

  try {
    // --- 2. GUARDAR EN FIRESTORE ---
    const appointmentsCollection = collection(db, 'appointments');
    const appointmentDoc = await addDoc(appointmentsCollection, newAppointmentDataForFirestore);
    console.log('Cita creada con éxito en Firestore con el ID:', appointmentDoc.id);

    // --- 3. ENVIAR CORREO DE CONFIRMACIÓN (NUEVO) ---
    console.log('Iniciando envío de correo de confirmación...');
    const emailResult = await sendAppointmentConfirmationEmail({
        patientEmail: newAppointmentDataForFirestore.patientEmail,
        patientName: newAppointmentDataForFirestore.patientName,
        doctorName: newAppointmentDataForFirestore.doctorName,
        specialty: newAppointmentDataForFirestore.specialty,
        appointmentDate: newAppointmentDataForFirestore.appointmentDate.toDate(),
        consultationType: newAppointmentDataForFirestore.consultationType,
    });
    
    if (emailResult.success) {
        console.log(`Correo de confirmación enviado exitosamente para cita ${appointmentDoc.id}`);
    } else {
        // Lanzamos un error si el correo falla para que el usuario sepa que algo salió mal.
        throw new Error(`La cita se guardó, pero no se pudo enviar el correo: ${emailResult.error}`);
    }

    // --- 4. SINCRONIZAR CON GOOGLE CALENDAR (en segundo plano) ---
    console.log('Iniciando sincronización con Google Calendar en segundo plano...');
    const calendarEventData = {
      id: appointmentDoc.id,
      patientName: patientFullName,
      doctorName: newAppointmentDataForFirestore.doctorName,
      specialty: newAppointmentDataForFirestore.specialty,
      appointmentDate: newAppointmentDataForFirestore.appointmentDate,
    };
    syncGoogleCalendarEvent(calendarEventData).then(result => {
        if (result.success) {
            console.log(`Sincronización con Google Calendar para cita ${appointmentDoc.id} iniciada.`);
        } else {
            console.error(`Error en la sincronización con Google Calendar para cita ${appointmentDoc.id}:`, result.error);
        }
    });
    
    return appointmentDoc.id;

  } catch (error) {
    console.error("Error durante el proceso de creación de la cita:", error);
    // El error ahora puede venir de Firestore o del envío de correo.
    throw new Error(error instanceof Error ? error.message : 'No se pudo completar el proceso de agendamiento.');
  }
}
