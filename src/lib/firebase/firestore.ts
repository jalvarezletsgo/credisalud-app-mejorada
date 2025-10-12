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
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { Appointment, UserProfile, AppointmentWithPatient } from '@/types';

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
  patientUid: string; // CORREGIDO
  paymentConfirmationNumber: string;
  selectedCity: string;
  specialty: string;
  status: string;
}

/**
 * Crea un nuevo documento de cita en la colección 'appointments'.
 * @param appointmentData - Un objeto que contiene todos los datos necesarios para la cita.
 * @param paymentImageFile - Un archivo de imagen opcional para el comprobante de pago.
 * @returns Un objeto indicando el éxito y el ID del nuevo documento.
 */
export const createAppointment = async (appointmentData: any, paymentImageFile: File | null) => {
  try {
    let imageUrl = '';
    // Si se proporciona una imagen, súbela a Firebase Storage
    if (paymentImageFile) {
      const storage = getStorage();
      const imageRef = ref(storage, `payment-proofs/${appointmentData.patientUid}/${Date.now()}_${paymentImageFile.name}`);
      const snapshot = await uploadBytes(imageRef, paymentImageFile);
      imageUrl = await getDownloadURL(snapshot.ref);
    }
    
    const docRef = await addDoc(collection(db, 'appointments'), {
      ...appointmentData,
      paymentImageUrl: imageUrl, // Guarda la URL de la imagen en Firestore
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
      where('patientUid', '==', userId), // CORREGIDO
      orderBy('appointmentDate', 'desc')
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
export const getAllAppointments = async (): Promise<{ success: boolean; data?: AppointmentWithPatient[]; error?: string; }> => {
    try {
        const profilesSnapshot = await getDocs(collection(db, 'profiles'));
        const profilesMap = new Map<string, UserProfile>();
        profilesSnapshot.forEach(doc => {
            profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
        });

        const q = query(collection(db, 'appointments'), orderBy('appointmentDate', 'desc'));
        const appointmentsSnapshot = await getDocs(q);

        const appointmentsWithPatientInfo: AppointmentWithPatient[] = appointmentsSnapshot.docs.map(doc => {
            const appointmentData = doc.data() as Appointment;
            const patientProfile = profilesMap.get(appointmentData.patientUid);

            const patientName = patientProfile 
                ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() 
                : 'Paciente Desconocido';
            
            return {
                ...appointmentData,
                id: doc.id,
                patientName: patientName,
                patientEmail: patientProfile?.email || 'N/A',
                patientId: appointmentData.patientUid, // Mapear Uid a Id para compatibilidad de la tabla
            };
        });

        return { success: true, data: appointmentsWithPatientInfo };
    } catch (error) {
        console.error("Error al obtener y combinar las citas:", error);
        const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error desconocido.';
        return { success: false, error: `No se pudieron cargar las citas. Detalle: ${errorMessage}` };
    }
};

    