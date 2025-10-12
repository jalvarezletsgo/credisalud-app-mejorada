import { db } from '@/lib/firebase/config';
import {
  collection, 
  addDoc, 
  Timestamp, 
  doc, 
  getDoc,
  query, 
  where, 
  getDocs, 
  orderBy 
} from 'firebase/firestore';
import type { Appointment, UserProfile } from '@/types';

// Interfaz para los datos de una nueva cita, basada en tu estructura de Firestore
export interface NewAppointmentData {
  appointmentDate: Timestamp;
  consultationPrice: number;
  consultationType: string;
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
  status: string;
}

/**
 * Crea un nuevo documento de cita en la colección 'appointments'.
 * @param appointmentData - Un objeto que contiene todos los datos necesarios para la cita.
 * @returns Un objeto indicando el éxito y el ID del nuevo documento.
 */
export const createAppointment = async (appointmentData: NewAppointmentData) => {
  try {
    const docRef = await addDoc(collection(db, 'appointments'), {
      ...appointmentData,
      createdAt: Timestamp.now(), // Añade la fecha de creación automáticamente
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error al crear la cita:', error);
    const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
    return { success: false, error: `No se pudo agendar la cita. Detalle: ${errorMessage}` };
  }
};

/**
 * Obtiene todas las citas para un paciente específico.
 * @param userId - El UID del paciente.
 * @returns Una lista de citas del usuario.
 */
export const getAppointmentsForUser = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'appointments'),
      where('patientUid', '==', userId), // Corregido a 'patientUid'
      orderBy('appointmentDate', 'desc') // Corregido a 'appointmentDate'
    );
    const querySnapshot = await getDocs(q);
    const appointments = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Convierte Timestamps a un formato serializable para Next.js
        const appointmentDate = data.appointmentDate instanceof Timestamp ? data.appointmentDate.toDate().toISOString() : null;
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : null;
        
        return { 
            id: doc.id, 
            ...data,
            appointmentDate,
            createdAt,
        } as Appointment; // Usamos el tipo Appointment que seguramente tienes en @/types
    });
    return { success: true, data: appointments };
  } catch (error) {
    console.error('Error al obtener las citas:', error);
    const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
    return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
  }
};

/**
 * Obtiene el perfil de un usuario desde la colección 'profiles'.
 * @param userId - El UID del usuario.
 * @returns El perfil del usuario o null si no se encuentra.
 */
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const docSnap = await getDoc(profileRef);

        if (docSnap.exists()) {
            return { uid: docSnap.id, ...docSnap.data() } as UserProfile;
        } else {
            console.log("No se encontró el perfil para el usuario:", userId);
            return null;
        }
    } catch (error) {
        console.error("Error al obtener el perfil del usuario:", error);
        return null;
    }
}

/**
 * Obtiene todas las citas de la base de datos (para un admin).
 * @returns Una lista de todas las citas.
 */
export const getAllAppointments = async () => {
    try {
        const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc')); // Corregido a 'appointmentDate'
        const querySnapshot = await getDocs(q);
        const appointments = querySnapshot.docs.map(doc => {
            const data = doc.data();
            const appointmentDate = data.appointmentDate instanceof Timestamp ? data.appointmentDate.toDate().toISOString() : null;
            const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : null;

            return {
                id: doc.id,
                ...data,
                appointmentDate,
                createdAt,
            } as Appointment;
        });
        return { success: true, data: appointments };
    } catch (error) {
        console.error("Error al obtener todas las citas:", error);
        const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
    }
};
