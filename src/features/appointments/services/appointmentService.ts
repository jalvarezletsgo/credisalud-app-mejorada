import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp, runTransaction, doc } from 'firebase/firestore';

// TIPOS CORREGIDOS
import type { DoctorProfileForClient as DoctorProfile } from '@/features/doctors/actions';
import type { TimeSlot } from '@/features/schedules/services/scheduleService';
import type { UserProfile } from '@/types'; 

export interface NewAppointmentData {
  doctor: DoctorProfile;
  date: Date;
  slot: TimeSlot;
  specialtyId: string;
  cityId: string;
  consultationType: string;
  paymentMethod: string; 
  patient: UserProfile;
  paymentReference?: string;
}

export async function createAppointment(data: NewAppointmentData): Promise<string> {
  const { doctor, cityId, consultationType, paymentMethod, patient, slot, paymentReference, specialtyId } = data;

  let status: string;
  const price = doctor.doctorInfo.consultationPrice || 0;

  if (paymentMethod === 'referido') {
    status = 'programada';
  } else if (paymentMethod === 'efectivo') {
    status = 'clinic_payment_pending';
  } else if (paymentMethod === 'pago_movil') {
    // Si hay referencia, se marca para confirmación. Si no, queda como programada.
    status = paymentReference ? 'pending_payment_confirmation' : 'programada';
  } else {
    status = 'programada';
  }
  
  const patientFullName = `${patient.nombre || ''} ${patient.apellido || ''}`.trim() || patient.email?.split('@')[0] || 'Paciente Sin Nombre';

  // Construcción del objeto para Firestore, ahora más robusto
  const newAppointmentDataForFirestore = {
    appointmentDate: Timestamp.fromDate(slot.time),
    consultationPrice: price,
    consultationType: consultationType,
    createdAt: serverTimestamp(),
    doctorName: `${doctor.nombre} ${doctor.apellido}`,
    doctorId: doctor.id,
    clinicAddress: doctor.doctorInfo?.clinicAddress || 'Dirección no especificada',
    patientEmail: patient.email,
    patientName: patientFullName,
    patientUid: patient.uid,
    patientPhone: patient.telefono || '',
    selectedCity: cityId,
    specialty: doctor.doctorInfo.specialty,
    specialtySlug: specialtyId, // Guardamos el slug para consistencia
    status: status,
    paymentConfirmationNumber: paymentReference || null,
    paymentImageUrl: null,
  };

  const appointmentsCollection = collection(db, 'appointments');
  const appointmentRef = doc(appointmentsCollection); // Generar ID por adelantado
  const profileRef = doc(db, 'profiles', patient.uid);

  try {
    // Usamos una transacción para asegurar que ambas escrituras (cita y pulso) ocurran o ninguna.
    await runTransaction(db, async (transaction) => {
        const profileDoc = await transaction.get(profileRef);
        if (!profileDoc.exists()) {
            throw "El perfil del paciente no fue encontrado.";
        }
        
        // 1. Crear la cita
        transaction.set(appointmentRef, newAppointmentDataForFirestore);
        
        // 2. Actualizar el Credi-Pulso del paciente
        const currentPulse = (profileDoc.data().crediPulse || 0) as number;
        transaction.update(profileRef, { crediPulse: currentPulse + 10 });
    });
    
    console.log('Cita y Credi-Pulso actualizados con éxito en transacción. ID de Cita:', appointmentRef.id);
    return appointmentRef.id;

  } catch (error) {
    console.error("Error durante el proceso de creación de la cita:", error);
    // El error ahora puede venir de Firestore o del envío de correo.
    throw new Error(error instanceof Error ? error.message : 'No se pudo completar el proceso de agendamiento.');
  }
}
