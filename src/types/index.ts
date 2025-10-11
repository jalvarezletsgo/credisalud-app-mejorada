import { Timestamp } from 'firebase/firestore';

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: number;
  doctorName: string;
  specialty: string;
  appointmentTimestamp: Timestamp;
  status: 'programada' | 'confirmada' | 'cancelada' | 'completada';
  createdAt: Timestamp;
}

export interface AppointmentWithPatient extends Appointment {
    patientName: string;
    patientEmail: string;
}

export interface UserProfile {
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'patient';
  crediPulse?: number;
  createdAt: Timestamp;
}
