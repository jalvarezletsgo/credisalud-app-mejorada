'use server';

import * as admin from 'firebase-admin';
import { getStorage } from 'firebase-admin/storage';

// Evita la inicialización múltiple en entornos de desarrollo (HMR)
if (!admin.apps.length) {
  try {
    const serviceAccount: admin.ServiceAccount = {
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.appspot.com`,
    });
    console.log('Firebase Admin SDK inicializado correctamente.');
  } catch (error: any) {
    // Es crucial loguear este error para depuración en el servidor
    console.error('Error al inicializar Firebase Admin SDK:', error.message);
  }
}

const adminDb = admin.firestore();
const adminAuth = admin.auth();
const adminStorage = getStorage();

export { adminDb, adminAuth, adminStorage };
