
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { syncGoogleCalendarEvent } from '@/app/dashboard/admin/user-management/actions';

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
 * Guarda una nueva cita en la colección 'appointments' de Firestore y la sincroniza con Google Calendar.
 * 
 * @param data - Un objeto que contiene toda la información de la cita recopilada.
 * @returns El ID del documento de la cita recién creada.
 * @throws Si ocurre un error al escribir en la base de datos o al sincronizar.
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
  
  // --- INICIO CORRECCIÓN: Construcción robusta del nombre del paciente ---
  const patientFullName = `${patient.nombre || ''} ${patient.apellido || ''}`.trim() || patient.email?.split('@')[0] || 'Paciente Sin Nombre';
  // --- FIN CORRECCIÓN ---

  try {
    const appointmentsCollection = collection(db, 'appointments');

    // Construye el objeto de la cita que se guardará en Firestore.
    const newAppointmentData = {
      appointmentDate: Timestamp.fromDate(slot.time),
      consultationPrice: price,
      consultationType: consultationType,
      createdAt: serverTimestamp(),
      doctorName: `${doctor.nombre} ${doctor.apellido}`,
      doctorId: doctor.id,
      patientEmail: patient.email,
      patientName: patientFullName, // Usar el nombre completo construido
      patientUid: patient.uid,
      selectedCity: cityId,
      specialty: doctor.doctorInfo.specialty,
      status: status,
      paymentConfirmationNumber: null,
      paymentImageUrl: null,
    };
    
    const appointmentDoc = await addDoc(appointmentsCollection, newAppointmentData);
    console.log('Cita creada con éxito en Firestore con el ID:', appointmentDoc.id);

    // --- INICIO AUTOMATIZACIÓN: Sincronizar con Google Calendar ---
    console.log('Iniciando sincronización automática con Google Calendar...');
    
    // Preparamos los datos seguros para el evento del calendario
    const calendarEventData = {
      id: appointmentDoc.id,
      patientName: patientFullName,
      doctorName: newAppointmentData.doctorName,
      specialty: newAppointmentData.specialty,
      appointmentDate: newAppointmentData.appointmentDate,
    };

    // Llamamos a la acción del servidor sin esperar a que termine, para no bloquear la UI.
    // El manejo de errores de esta acción se hace en el lado del servidor.
    syncGoogleCalendarEvent(calendarEventData).then(result => {
        if (result.success) {
            console.log(`Sincronización con Google Calendar para cita ${appointmentDoc.id} iniciada. Evento: ${result.googleEventId}`);
        } else {
            console.error(`Error en la sincronización automática con Google Calendar para cita ${appointmentDoc.id}:`, result.error);
            // En un futuro, se podría registrar este fallo para reintentar más tarde.
        }
    });
    // --- FIN AUTOMATIZACIÓN ---
    
    return appointmentDoc.id;

  } catch (error) {
    console.error("Error al crear la cita en Firestore:", error);
    throw new Error('No se pudo guardar la cita en la base de datos.');
  }
}

    