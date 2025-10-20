'use server';

import { getStorage } from 'firebase-admin/storage';
import * as admin from 'firebase-admin';

// --- INICIO: Lógica para inicializar firebase-admin ---
// Esto evita que la app se inicialice múltiples veces en el entorno de Next.js
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Reemplaza los escapes de nueva línea para que la clave privada sea válida
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
      storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com`
    });
  } catch (error: any) {
    console.error('Error al inicializar Firebase Admin SDK:', error);
  }
}
// --- FIN: Lógica de inicialización ---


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
    const bucket = getStorage().bucket();
    const filePath = `payment_proofs/${userId}/${proposalId}/${paymentId}-${file.name}`;
    
    // Convertir el archivo a un Buffer para subirlo con el Admin SDK
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const fileUpload = bucket.file(filePath);

    await fileUpload.save(fileBuffer, {
        metadata: {
            contentType: file.type,
            metadata: {
                firebaseStorageDownloadTokens: paymentId // Usar un ID único como token
            }
        },
    });

    // Construir la URL pública manualmente
    const downloadURL = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(filePath)}?alt=media&token=${paymentId}`;

    return { success: true, url: downloadURL };

  } catch (error) {
    console.error('[Server Action Error] Falló la subida del recibo:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido del servidor al subir el archivo.';
    return { success: false, error: errorMessage };
  }
}
