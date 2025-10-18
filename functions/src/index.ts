
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// La función ya no es necesaria, la lógica se movió a una Server Action.
// Dejamos el archivo vacío para deshabilitarla.

admin.initializeApp();

export const sendAppointmentConfirmationEmail = functions.firestore
  .document('appointments/{appointmentId}')
  .onCreate(async (snap, context) => {
      console.log('Función `sendAppointmentConfirmationEmail` deshabilitada. La lógica ahora vive en una Server Action.');
      return;
  });
