'use client';

import { Timestamp } from 'firebase/firestore';

// Define los posibles días de la semana para consistencia
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

// Define los posibles estados de una cita para consistencia
export type AppointmentStatus =
  | 'programada'
  | 'confirmada'
  | 'pre_completada' // <-- NUEVO ESTADO "CHISMOSO"
  | 'completada'
  | 'cancelada'
  | 'inasistencia_confirmada' // <-- NUEVO ESTADO
  | 'clinic_payment_pending'
  | 'paid'
  | 'pending_refund'
  | 'refunded'
  | 'pending_payment_confirmation';

/**
 * Representa la estructura de un documento en la colección 'appointments' de Firestore.
 */
export interface Appointment {
  id: string; // ID del documento de Firestore
  appointmentDate: Timestamp;
  consultationPrice: number;
  consultationType?: string;
  createdAt: Timestamp;
  doctorName: string;
  doctorId?: string;
  clinicAddress?: string;
  patientEmail: string;
  patientLastName?: string;
  patientName: string;
  patientPhone?: string;
  patientUid: string;
  paymentConfirmationNumber?: string;
  selectedCity: string;
  specialty: string;
  specialtySlug?: string;
  status: AppointmentStatus | string;
  googleEventId?: string;
  
  // Campos de pago
  paymentMethod?: string;
  exchangeRate?: number;
  paymentNotes?: string;
  paidAt?: Timestamp;
  paymentRecipient?: 'credisalud' | 'doctor'; // NUEVO CAMPO

  // Campos de Feedback
  feedbackAttended?: 'yes' | 'no' | null;
  feedbackRating?: number | null;
  feedbackComment?: string | null;

  // NUEVOS CAMPOS DE TRAZABILIDAD
  finalizedBy?: 'doctor' | 'credisalud' | 'system';
  finalizedAt?: Timestamp;

  paymentImageUrl?: string;
}

/**
 * Define la estructura detallada de la información profesional de un doctor.
 */
export interface DoctorInfo {
  specialty: string;
  specialtySlug?: string;
  medicalLicense: string;
  consultationPrice: number;
  clinicAddress: string;
  city: string;
  isActive: boolean;
  consultationDays: readonly DayOfWeek[];
  consultationStartHour: number;
  consultationEndHour: number;
  calendarEmail?: string;
  personalEmail?: string;
  whatsappNumber?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  maxConsultationsPerDay?: number;
}

/**
 * Define la estructura del micro-crédito Vital-Express para un usuario.
 */
export interface VitalExpressInfo {
  creditLimit: number;
  currentDebt: number;
  lastTransactionDate?: Timestamp;
}


/**
 * Representa la estructura de un documento en la colección 'profiles' de Firestore.
 */
export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  role: 'superadmin' | 'admin' | 'patient' | 'vendor' | 'doctor' | 'assistant' | 'guest' | 'corporate';
  crediPulse: number;
  createdAt: Timestamp;
  referrerId?: string;
  progressStep?: number;
  referralCode?: string;
  imageUrl?: string | null;
  
  address?: string;
  city?: string;
  country?: string;
  maritalStatus?: 'soltero' | 'casado' | 'divorciado' | 'viudo';
  numberOfChildren?: number;
  
  edad?: string;
  estatura?: string;
  peso?: string;
  allergies?: string;
  
  doctorInfo?: Partial<DoctorInfo>;

  vitalExpress?: VitalExpressInfo;
}

/**
 * Representa la estructura de un documento en la colección 'proposals' de Firestore.
 */
export interface Proposal {
  id: string;
  appointmentId: string;
  patientName: string;
  patientUid: string;
  doctorName?: string;
  specialty?: string;
  status: 'draft' | 'sent' | 'negotiation' | 'approved' | 'rejected' | 'active' | 'completed' | 'defaulted';
  createdAt: Timestamp;
  appointmentBudgetAmount?: number;
  doctorMinimumUpfrontPercent?: number;
  doctorSuggestedMonths?: number;
  treatmentDescription?: string;
  ccEmail?: string;
  patientInitialOffer?: number;
  patientMonthlyOffer?: number;
  patientDecisionDate?: Timestamp;
  contractAcceptedDate?: Timestamp;
  planActivationDate?: Timestamp;
  adminFeePercent?: number;
}


/**
 * Extiende la interfaz de Cita para incluir datos del paciente y su propuesta.
 */
export interface AppointmentWithPatient extends Appointment {
  patientName: string;
  patientEmail: string;
  patientId: string;
  proposal?: Proposal; // Propuesta puede ser opcional
}

/**
 * Representa la estructura de un documento en la subcolección 'payments' de una propuesta.
 */
export interface Payment {
  id: string;
  amount: number;
  createdAt: Timestamp;
  method: 'stripe' | 'zelle' | 'cash' | 'transfer' | 'manual_admin';
  status: 'pending' | 'verified' | 'rejected';
  paidTo: 'credisalud' | 'doctor';
  transactionId?: string;
  notes?: string;
  receiptUrl?: string;
  verifiedBy?: string;
  verifiedAt?: Timestamp;
}

export interface PaymentWithContext extends Payment {
  proposalId: string;
  patientName: string;
  patientUid: string;
}

export interface AppointmentWithExtras extends AppointmentWithPatient {
    proposal?: Proposal;
}
