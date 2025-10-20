'use server';

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';

export async function uploadPaymentReceipt(
  userId: string, // El UID del paciente, para la regla de seguridad
  proposalId: string,
  paymentId: string,
  formData: FormData
): Promise<{ success: boolean; url?: string; error?: string }> {
  const file = formData.get('receipt') as File;

  if (!file) {
    return { success: false, error: 'No se encontró el archivo en el formulario.' };
  }
  if (!userId) {
    return { success: false, error: 'No se proporcionó el ID de usuario.' };
  }

  try {
    // RUTA CORREGIDA: Ajustada para coincidir con las reglas de Storage.
    const filePath = `payment_proofs/${userId}/${proposalId}/${paymentId}-${file.name}`;
    const storageRef = ref(storage, filePath);
    
    const uploadResult = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(uploadResult.ref);

    return { success: true, url: downloadURL };
  } catch (error) {
    console.error('[Server Action Error] Falló la subida del recibo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido del servidor.';
    return { success: false, error: errorMessage };
  }
}
