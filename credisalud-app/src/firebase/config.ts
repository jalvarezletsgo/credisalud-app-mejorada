// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyA_JoemZsR_dXVM8vD-LzvHz-vYjDZG88A",
  authDomain: "credisalud-agenda.firebaseapp.com",
  projectId: "credisalud-agenda",
  storageBucket: "credisalud-agenda.appspot.com",
  messagingSenderId: "57823164365",
  appId: "1:57823164365:web:1338a9f387d2c9833fb684",
  measurementId: "G-Q5MEFPXK9W"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

// Initialize Analytics only if it's supported
const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null);

export { app, db, auth, storage, analytics };
