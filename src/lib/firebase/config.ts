import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const projectId = 'credisalud-agenda';

export const firebaseConfig = {
  apiKey: "AIzaSyA_JoemZsR_dXVM8vD-LzvHz-vYjDZG88A",
  authDomain: `${projectId}.firebaseapp.com`,
  projectId: projectId,
  storageBucket: `${projectId}.appspot.com`,
  messagingSenderId: "57823164365",
  appId: "1:578231-LzvHz-vYjDZG88A:web:5c1b697845f3d4a2b1a1a5",
};

// --- SINGLETON PATTERN PARA SERVIDOR ---
interface FirebaseInstances {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

// Usamos una variable global para almacenar la instancia
// En un entorno de servidor, 'globalThis' es el objeto global
const g = globalThis as typeof globalThis & {
  _firebaseInstances?: FirebaseInstances;
};

function getFirebaseInstances(): FirebaseInstances {
  if (process.env.NODE_ENV === 'development' && g._firebaseInstances) {
    return g._firebaseInstances;
  }

  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  const auth = getAuth(app);
  const db = getFirestore(app);

  const instances = { app, auth, db };

  if (process.env.NODE_ENV === 'development') {
    g._firebaseInstances = instances;
  }
  
  return instances;
}

const { app, auth, db } = getFirebaseInstances();
const storage = getStorage(app);

export { app, auth, db, storage };
