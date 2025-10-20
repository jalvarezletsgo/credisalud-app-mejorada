'use server';

import { adminStorage } from '@/lib/firebase/admin-config'; // Importar storage ya inicializado
import type { UploadOptions } from '@google-cloud/storage';
import { v4 as uuidv4 } from 'uuid'; // Para generar tokens únicos

export async function uploadPaymentReceipt(
  userId: string,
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
    const bucket = adminStorage.bucket();
    // La ruta coincide con las reglas de seguridad de Storage
    const filePath = `payment_proofs/${userId}/${proposalId}/${paymentId}-${file.name}`;
    
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const fileUpload = bucket.file(filePath);
    
    const downloadToken = uuidv4();

    // Opciones para la subida, incluyendo el token para la URL pública
    const options: UploadOptions = {
        metadata: {
            contentType: file.type,
            metadata: {
                firebaseStorageDownloadTokens: downloadToken
            }
        },
    };

    await fileUpload.save(fileBuffer, options);

    // Construir la URL pública manualmente, que es más fiable en el servidor
    const downloadURL = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filePath)}?alt=media&token=${downloadToken}`;

    return { success: true, url: downloadURL };

  } catch (error) {
    console.error('[Server Action Error] Falló la subida del recibo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido del servidor al subir el archivo.';
    return { success: false, error: errorMessage };
  }
}
