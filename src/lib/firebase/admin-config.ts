import * as admin from 'firebase-admin';
import { getStorage } from 'firebase-admin/storage';

// --- INICIO: Lógica para inicializar firebase-admin como singleton ---
// Esto evita que la app se inicialice múltiples veces en el entorno de Next.js
if (!admin.apps.length) {
  try {
    // Estas variables de entorno deben estar configuradas en tu servidor de Vercel/Next.js
    const serviceAccount = {
      projectId: 'credisalud-agenda',
      clientEmail: 'firebase-adminsdk-i1d54@credisalud-agenda.iam.gserviceaccount.com',
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: 'credisalud-agenda.appspot.com'
    });
    console.log("Firebase Admin SDK inicializado correctamente.");
  } catch (error: any) {
    console.error('Error al inicializar Firebase Admin SDK:', error);
  }
}
// --- FIN: Lógica de inicialización ---

// Exportamos los servicios de admin que necesitemos en la app
const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = getStorage();

export { adminDb, adminAuth, adminStorage };
