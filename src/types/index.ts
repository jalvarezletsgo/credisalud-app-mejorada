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
    patientEmail: string;
}
