import { Timestamp } from 'firebase/firestore';

// Define los posibles estados de una cita para consistencia
export type AppointmentStatus = 
  | 'programada'
  | 'confirmada'
  | 'cancelada'
  | 'completada'
  | 'clinic_payment_pending'
  | 'paid'
  | 'pending_refund'
  | 'refunded';

/**
 * Representa la estructura de un documento en la colección 'appointments' de Firestore.
 */
export interface Appointment {
  id: string; // ID del documento de Firestore
  appointmentTimestamp: Timestamp;
  consultationPrice: number;
  consultationType: string;
  createdAt: Timestamp;
  doctorName: string;
  patientEmail: string;
  patientLastName: string;
  patientName: string;
  patientPhone: string;
  patientId: string; // Cambio de patientUid a patientId para consistencia
  paymentConfirmationNumber: string;
  selectedCity: string;
  selectedDoctorId: string;
  specialty: string; // Cambio de selectedSpecialty a specialty
  status: AppointmentStatus | string;
}

/**
 * Representa la estructura de un documento en la colección 'profiles' de Firestore.
 */
export interface UserProfile {
  id: string; // ID del documento (es el mismo que el uid de Auth)
  uid: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  role: 'superadmin' | 'admin' | 'patient' | 'vendor' | 'doctor' | 'assistant' | 'guest';
  crediPulse: number;
  createdAt: Timestamp;
}

/**
* Extiende la interfaz de Cita para incluir datos del paciente.
*/
export interface AppointmentWithPatient extends Appointment {
  patientName: string;
  patientEmail: string;
}
