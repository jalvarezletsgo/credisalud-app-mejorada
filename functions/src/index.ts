import {onDocumentCreated} from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";

// Simplemente un log para confirmar que la función se despliega pero está inactiva.
export const onappointmentcreated = onDocumentCreated("appointments/{appointmentId}", (event) => {
    logger.log("Función `onappointmentcreated` ejecutada, pero la lógica de envío de correo está deshabilitada y manejada por una Server Action.");
    return;
});
