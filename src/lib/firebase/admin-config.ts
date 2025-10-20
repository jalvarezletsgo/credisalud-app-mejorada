import * as admin from 'firebase-admin';
import { getStorage } from 'firebase-admin/storage';

// --- INICIO: Lógica para inicializar firebase-admin como singleton ---
// Esto evita que la app se inicialice múltiples veces en el entorno de Next.js
if (!admin.apps.length) {
  try {
    // Estas variables de entorno deben estar configuradas en tu servidor de Vercel/Next.js
    const serviceAccount = {
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.appspot.com`
    });
    console.log("Firebase Admin SDK inicializado correctamente.");
  } catch (error: any) {
    console.error('Error al inicializar Firebase Admin SDK:', error);
  }
}
// --- FIN: Lógica de inicialización ---

// Exportamos los servicios de admin que necesitemos en la app
const db = admin.firestore();
const auth = admin.auth();
const storage = getStorage();

export { db as adminDb, auth as adminAuth, storage as adminStorage };
