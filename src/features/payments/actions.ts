'use server';

import { adminStorage } from '@/lib/firebase/admin-config';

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
  if (!userId || !proposalId || !paymentId) {
    return { success: false, error: 'Faltan IDs para construir la ruta del archivo.' };
  }

  try {
    const bucket = adminStorage.bucket();
    const filePath = `payment_proofs/${userId}/${proposalId}/${paymentId}-${file.name}`;
    
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    // Sube el archivo al bucket
    await bucket.file(filePath).save(fileBuffer, {
      metadata: {
        contentType: file.type,
      },
    });

    // Para obtener una URL de descarga firmada (con tiempo de expiración)
    // Esto es más seguro que hacer los archivos públicos.
    const [url] = await bucket.file(filePath).getSignedUrl({
      action: 'read',
      expires: '03-09-2491', // Una fecha muy lejana en el futuro
    });

    return { success: true, url: url };

  } catch (error) {
    console.error('[Server Action Error] Falló la subida del recibo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido del servidor al subir el archivo.';
    return { success: false, error: errorMessage };
  }
}
