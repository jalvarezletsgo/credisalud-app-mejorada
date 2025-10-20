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

// --- SINGLETON PATTERN PARA SERVIDOR Y CLIENTE ---
// Esto asegura que solo inicialicemos Firebase una vez.
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
