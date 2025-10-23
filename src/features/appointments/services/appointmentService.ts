
import { db } from '@/lib/firebase/config';
import { collection, addDoc, serverTimestamp, Timestamp, runTransaction, doc } from 'firebase/firestore';

// TIPOS CORREGIDOS
import type { DoctorProfileForClient as DoctorProfile } from '@/app/dashboard/book-appointment/components/doctor-and-schedule-selector';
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
    specialtySlug: specialtyId, // <-- CORRECCIÓN: Aseguramos que el slug siempre se guarde.
    status: status,
    paymentConfirmationNumber: paymentReference || null,
    paymentImageUrl: null,
  };

  const appointmentsCollection = collection(db, 'appointments');
  const appointmentRef = doc(appointmentsCollection);
  const profileRef = doc(db, 'profiles', patient.uid);

  try {
    await runTransaction(db, async (transaction) => {
        const profileDoc = await transaction.get(profileRef);
        if (!profileDoc.exists()) {
            throw "El perfil del paciente no fue encontrado.";
        }
        
        transaction.set(appointmentRef, newAppointmentDataForFirestore);
        
        const currentPulse = (profileDoc.data().crediPulse || 0) as number;
        transaction.update(profileRef, { crediPulse: currentPulse + 10 });
    });
    
    console.log('Cita y Credi-Pulso actualizados con éxito en transacción. ID de Cita:', appointmentRef.id);
    return appointmentRef.id;

  } catch (error) {
    console.error("Error durante el proceso de creación de la cita:", error);
    throw new Error(error instanceof Error ? error.message : 'No se pudo completar el proceso de agendamiento.');
  }
}
