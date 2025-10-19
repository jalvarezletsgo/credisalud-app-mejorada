
import {onDocumentCreated} from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

// La sintaxis de la función ha sido actualizada a la v2 de Cloud Functions.
// La lógica original, que está deshabilitada, se mantiene.

admin.initializeApp();

export const sendAppointmentConfirmationEmail = onDocumentCreated("appointments/{appointmentId}", (event) => {
    logger.log("Función `sendAppointmentConfirmationEmail` deshabilitada. La lógica ahora vive en una Server Action.");
    return;
});
