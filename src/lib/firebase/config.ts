import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const projectId = 'credisalud-agenda';

const firebaseConfig = {
  apiKey: "AIzaSyA_JoemZsR_dXVM8vD-LzvHz-vYjDZG88A",
  authDomain: `${projectId}.firebaseapp.com`,
  projectId: projectId,
  storageBucket: `${projectId}.appspot.com`,
  messagingSenderId: "57823164365",
  appId: "1:57823164365:web:5c1b697845f3d4a2b1a1a5",
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
