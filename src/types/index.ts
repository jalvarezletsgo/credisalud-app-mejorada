import { Timestamp } from 'firebase/firestore';

// Define los posibles estados de una cita para consistencia
export type AppointmentStatus = 
  | 'clinic_payment_pending'
  | 'paid'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'pending_refund'
  | 'refunded';

/**
 * Representa la estructura de un documento en la colección 'appointments' de Firestore.
 * Está alineada con tu base de datos en producción.
 */
export interface Appointment {
  id: string; // ID del documento de Firestore
  appointmentDate: Timestamp | string; // Es Timestamp en Firestore, string en el cliente
  consultationPrice: number;
  consultationType: string;
  createdAt: Timestamp | string;
  doctorName: string;
  patientEmail: string;
  patientLastName: string;
  patientName: string;
  patientPhone: string;
  patientUid: string;
  paymentConfirmationNumber: string;
  selectedCity: string;
  selectedDoctorId: string;
  selectedSpecialty: string;
  status: AppointmentStatus | string; // Permite autocompletado y flexibilidad
}

/**
 * Representa la estructura de un documento en la colección 'profiles' de Firestore.
 */
export interface UserProfile {
  uid: string; // El UID del usuario, que es el ID del documento
  email: string;
  nombre?: string; // Compatibility with existing data
  apellido?: string; // Compatibility with existing data
  firstName?: string; // Legacy field
  lastName?: string;  // Legacy field
  telefono?: string; // Campo opcional para el número de teléfono
  // Roles basados en tus reglas de seguridad de Firestore
  role: 'admin' | 'patient' | 'vendedor' | 'doctor' | 'asistente_doctor' | 'superadmin' | 'guest' | 'coach';
  crediPulse?: number;
  createdAt: Timestamp;
  progressStep?: number; // << NUEVO CAMPO PARA EL VIAJE DEL CLIENTE
  id: string; // Explicitly add id for easier use

}
