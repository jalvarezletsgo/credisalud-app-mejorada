import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp, runTransaction, doc } from 'firebase/firestore';
import { syncGoogleCalendarEvent, sendAppointmentConfirmationEmail } from '@/app/dashboard/admin/user-management/actions';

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
  const { doctor, cityId, consultationType, paymentMethod, patient, slot } = data;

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
    clinicAddress: doctor.doctorInfo.clinicAddress || 'Dirección no especificada', // <-- ¡AQUÍ ESTÁ LA CORRECIÓN!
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

  const appointmentsCollection = collection(db, 'appointments');
  const appointmentRef = doc(appointmentsCollection); // Creamos una referencia sin guardarla aún

  const profileRef = doc(db, 'profiles', patient.uid);

  try {
    // Usamos una transacción para asegurar que ambas escrituras (cita y perfil) ocurran o ninguna.
    await runTransaction(db, async (transaction) => {
        const profileDoc = await transaction.get(profileRef);
        if (!profileDoc.exists()) {
            throw "El perfil del paciente no fue encontrado.";
        }

        // 1. Guardar la nueva cita
        transaction.set(appointmentRef, newAppointmentDataForFirestore);

        // 2. Actualizar el Credi-Pulso del paciente
        const currentPulse = (profileDoc.data().crediPulse || 0) as number;
        transaction.update(profileRef, { crediPulse: currentPulse + 10 });
    });
    
    console.log('Cita y Credi-Pulso actualizados con éxito en transacción. ID de Cita:', appointmentRef.id);

    // --- Lógica post-escritura (enviar correos, etc.) ---
    const emailResult = await sendAppointmentConfirmationEmail({
        patientEmail: newAppointmentDataForFirestore.patientEmail,
        patientName: newAppointmentDataForFirestore.patientName,
        doctorName: newAppointmentDataForFirestore.doctorName,
        specialty: newAppointmentDataForFirestore.specialty,
        appointmentDate: newAppointmentDataForFirestore.appointmentDate.toDate(),
        consultationType: newAppointmentDataForFirestore.consultationType,
        clinicAddress: newAppointmentDataForFirestore.clinicAddress, // Pasar dirección al correo
    });
    
    if (emailResult.success) {
        console.log(`Correo de confirmación enviado para cita ${appointmentRef.id}`);
    } else {
        // En un caso real, podríamos querer registrar este fallo en algún lugar (ej. logs de errores)
        // pero no necesariamente detener todo el flujo, ya que la cita SÍ se creó.
        console.warn(`La cita se guardó, pero no se pudo enviar el correo: ${emailResult.error}`);
    }

    // Sincronizar con Google Calendar en segundo plano (no bloquea la respuesta al usuario)
    syncGoogleCalendarEvent({
      id: appointmentRef.id,
      patientName: patientFullName,
      doctorName: newAppointmentDataForFirestore.doctorName,
      specialty: newAppointmentDataForFirestore.specialty,
      appointmentDate: newAppointmentDataForFirestore.appointmentDate,
      clinicAddress: newAppointmentDataForFirestore.clinicAddress, // Pasar dirección a G-Calendar
    } as any).then(result => {
        if (result.success) console.log(`Sincronización con Google Calendar para cita ${appointmentRef.id} iniciada.`);
        else console.error(`Error en la sincronización con Google Calendar para cita ${appointmentRef.id}:`, result.error);
    });
    
    return appointmentRef.id;

  } catch (error) {
    console.error("Error durante el proceso de creación de la cita:", error);
    // Relanzamos el error para que la UI pueda manejarlo (ej. mostrar un toast de error)
    throw new Error(error instanceof Error ? error.message : 'No se pudo completar el proceso de agendamiento.');
  }
}
