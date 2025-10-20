'use server';

import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config'; // Importa la instancia de storage

export async function uploadPaymentReceipt(
  proposalId: string,
  paymentId: string,
  formData: FormData
): Promise<{ success: boolean; url?: string; error?: string }> {
  const file = formData.get('receipt') as File;

  if (!file) {
    return { success: false, error: 'No se encontró el archivo en el formulario.' };
  }

  try {
    const filePath = `payment-receipts/${proposalId}/${paymentId}-${file.name}`;
    const storageRef = ref(storage, filePath);
    
    // Sube el archivo
    const uploadResult = await uploadBytes(storageRef, file);
    
    // Obtiene la URL de descarga
    const downloadURL = await getDownloadURL(uploadResult.ref);

    return { success: true, url: downloadURL };
  } catch (error) {
    console.error('[Server Action Error] Falló la subida del recibo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido del servidor.';
    return { success: false, error: errorMessage };
  }
}
