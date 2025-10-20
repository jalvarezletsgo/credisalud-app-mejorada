'use client';

import { Timestamp } from 'firebase/firestore';

// Define los posibles días de la semana para consistencia
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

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
  appointmentDate: Timestamp;
  consultationPrice: number;
  consultationType?: string;
  createdAt: Timestamp;
  doctorName: string;
  doctorId?: string;
  clinicAddress?: string; // Dirección del consultorio al momento de la cita
  patientEmail: string;
  patientLastName: string;
  patientName: string;
  patientPhone?: string;
  patientUid: string;
  paymentConfirmationNumber?: string;
  selectedCity: string;
  specialty: string;
  status: AppointmentStatus | string;
  googleEventId?: string; // ID del evento de Google Calendar
  
  // Campos de pago
  paymentMethod?: 'cash_usd' | 'cash_ves' | 'transfer' | 'zelle'; // Métodos de pago
  exchangeRate?: number; // Tasa de cambio si el pago fue en Bs.
  paymentNotes?: string; // Notas adicionales sobre el pago
  paidAt?: Timestamp; // Fecha y hora en que se registró el pago

  // Nuevos campos de Feedback
  attended?: boolean; // ¿El paciente asistió?
  doctorRating?: number; // Valoración del doctor (1-5)
  feedbackReceivedAt?: Timestamp; // Fecha en que se recibió el feedback


  // Campos que pueden no estar en todos los documentos
  paymentImageUrl?: string;
}

/**
 * Define la estructura detallada de la información profesional de un doctor.
 */
export interface DoctorInfo {
  specialty: string;
  medicalLicense: string;
  consultationPrice: number;
  clinicAddress: string;
  city?: string;
  isActive: boolean;
  consultationDays: DayOfWeek[];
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
  creditLimit: number;      // El límite máximo de crédito que tiene el usuario ($40, $80, etc.)
  currentDebt: number;      // La cantidad que debe actualmente de este crédito.
  lastTransactionDate?: Timestamp; // Fecha de la última disposición de crédito.
}


/**
 * Representa la estructura de un documento en la colección 'profiles' de Firestore.
 */
export interface UserProfile {
  id: string; // ID del documento (es el mismo que el uid de Auth)
  uid: string;
  email: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  role: 'superadmin' | 'admin' | 'patient' | 'vendor' | 'doctor' | 'assistant' | 'guest';
  crediPulse: number;
  createdAt: Timestamp;
  referrerId?: string; // ID de quien reifirió a este usuario
  progressStep?: number;
  referralCode?: string;
  imageUrl?: string | null; // Puede ser una URL o null
  
  // --- Campos Adicionales para Paciente/Vendedor ---
  address?: string;
  city?: string;
  country?: string;
  maritalStatus?: 'soltero' | 'casado' | 'divorciado' | 'viudo';
  numberOfChildren?: number;
  
  // --- Campos Específicos de Paciente ---
  edad?: string;
  estatura?: string;
  peso?: string;
  allergies?: string;
  
  // --- Información específica del doctor ---
  doctorInfo?: Partial<DoctorInfo>;

  // --- NUEVO: Información de Vital-Express ---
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
  // Campos para la contra-oferta del paciente
  patientInitialOffer?: number;
  patientMonthlyOffer?: number;
  patientDecisionDate?: Timestamp; // Fecha en que el paciente aprueba o rechaza
  contractAcceptedDate?: Timestamp; // Fecha en que el paciente firma/acepta el contrato
  planActivationDate?: Timestamp; // Fecha de activación del plan
  adminFeePercent?: number; // % de Fee Administrativo
}


/**
 * Extiende la interfaz de Cita para incluir datos del paciente.
 */
export interface AppointmentWithPatient extends Appointment {
  patientName: string;
  patientEmail: string;
  patientId: string;
}

/**
 * Representa la estructura de un documento en la subcolección 'payments' de una propuesta.
 */
export interface Payment {
  id: string;
  amount: number;
  createdAt: Timestamp;
  method: 'stripe' | 'zelle' | 'cash' | 'transfer' | 'manual_admin';
  status: 'pending' | 'verified' | 'rejected'; // Nuevo estado de verificación
  paidTo: 'credisalud' | 'doctor'; // Quién recibió el pago
  transactionId?: string;
  notes?: string;
  receiptUrl?: string; // URL del comprobante de pago
  verifiedBy?: string; // UID del admin que verificó
  verifiedAt?: Timestamp; // Fecha de verificación
}
