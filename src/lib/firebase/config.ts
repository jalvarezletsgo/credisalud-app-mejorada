import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const projectId = 'credisalud-agenda';

// Exportamos la configuración para que pueda ser usada en scripts externos como el de migración
export const firebaseConfig = {
  apiKey: "AIzaSyA_JoemZsR_dXVM8vD-LzvHz-vYjDZG88A",
  authDomain: `${projectId}.firebaseapp.com`,
  projectId: projectId,
  storageBucket: `${projectId}.appspot.com`,
  messagingSenderId: "57823164365",
  appId: "1:578231-LzvHz-vYjDZG88A:web:5c1b697845f3d4a2b1a1a5",
};


// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
