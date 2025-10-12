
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
  appointmentDate: Timestamp; // Corregido
  consultationPrice: number;
  consultationType: string;
  doctorName: string;
  patientEmail: string;
  patientLastName: string;
  patientName: string;
  patientPhone: string;
  patientId: string;
  paymentConfirmationNumber: string;
  selectedCity: string;
  specialty: string;
  status: string;
}

/**
 * Crea un nuevo documento de cita en la colección 'appointments'.
 * @param appointmentData - Un objeto que contiene todos los datos necesarios para la cita.
 * @returns Un objeto indicando el éxito y el ID del nuevo documento.
 */
export const createAppointment = async (appointmentData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'appointments'), {
      ...appointmentData,
      createdAt: Timestamp.now(),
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
      where('patientId', '==', userId), 
      orderBy('appointmentDate', 'desc') // Corregido
    );
    const querySnapshot = await getDocs(q);
    const appointments = querySnapshot.docs.map(doc => {
        return { id: doc.id, ...doc.data() } as Appointment;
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
            return { id: docSnap.id, ...(docSnap.data() as Omit<UserProfile, 'id'>) };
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
 * Obtiene todas las citas y las combina con los nombres de los pacientes.
 * @returns Una lista de todas las citas con la información del paciente incrustada.
 */
export const getAllAppointments = async () => {
    try {
        // 1. Obtener todos los perfiles y crear un mapa para búsqueda rápida
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        const profilesMap = new Map<string, UserProfile>();
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        // 2. Obtener todas las citas
        const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc')); // Corregido
        const appointmentsSnapshot = await getDocs(q);

        // 3. Combinar los datos de forma defensiva
        const appointmentsWithPatientInfo = appointmentsSnapshot.docs.map(doc => {
            const appointmentData = doc.data();
            const patientProfile = profilesMap.get(appointmentData.patientId);

            // Se construye el nombre completo, manejando posibles valores nulos o indefinidos
            const patientName = patientProfile 
                ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() 
                : 'Paciente Desconocido';
            
            // Construir el objeto de cita final, asegurando que todos los campos requeridos estén presentes
            // o tengan un valor por defecto seguro.
            const finalAppointment: Appointment = {
                id: doc.id,
                appointmentDate: appointmentData.appointmentDate instanceof Timestamp ? appointmentData.appointmentDate : new Timestamp(0, 0), // Corregido
                consultationPrice: appointmentData.consultationPrice || 0,
                createdAt: appointmentData.createdAt instanceof Timestamp ? appointmentData.createdAt : new Timestamp(0, 0),
                doctorName: appointmentData.doctorName || 'Doctor no asignado',
                patientEmail: patientProfile?.email || 'N/A',
                patientLastName: patientProfile?.apellido || '', // Corregido a apellido
                patientName: patientName,
                patientId: appointmentData.patientId,
                specialty: appointmentData.specialty || 'Especialidad no definida',
                status: appointmentData.status || 'desconocido',
                selectedCity: appointmentData.selectedCity || 'Ciudad no definida',
                // Copia otros campos opcionales de forma segura
                consultationType: appointmentData.consultationType,
                patientPhone: appointmentData.patientPhone,
                paymentConfirmationNumber: appointmentData.paymentConfirmationNumber,
                paymentImageUrl: appointmentData.paymentImageUrl
            };
            return finalAppointment;
        });

        return { success: true, data: appointmentsWithPatientInfo };
    } catch (error) {
        console.error("Error al obtener y combinar las citas:", error);
        const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
    }
};
