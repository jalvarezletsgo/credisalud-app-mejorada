import {onDocumentCreated} from "firebase-functions/v2/firestore";
import {onCall, HttpsError} from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

admin.initializeApp();

/**
 * @summary Cloud Function para asignar el rol de administrador a un usuario.
 * @description Esta función "onCall" solo puede ser ejecutada por un usuario que ya sea administrador.
 *              Toma el email de un usuario y le asigna un Custom Claim { role: 'admin' }.
 * @param {string} data.email - El email del usuario al que se le asignará el rol de admin.
 * @returns {Promise<{result: string}>} - Un objeto con un mensaje de éxito.
 * @throws {HttpsError} - Lanza un error si el que llama no está autenticado, no es admin,
 *                        o si el usuario objetivo no se encuentra.
 */
export const setAdminRole = onCall(async (request) => {
  // 1. Verificar si el usuario que llama es un administrador.
  // El custom claim 'role' debe estar presente en el token de autenticación.
  if (request.auth?.token?.role !== 'admin') {
    logger.error("Petición para setAdminRole por un usuario no autorizado.", {uid: request.auth?.uid});
    throw new HttpsError('permission-denied', 'Solo un administrador puede asignar roles.');
  }

  const email = request.data.email;
  if (!email) {
    throw new HttpsError('invalid-argument', 'El email es requerido.');
  }

  try {
    // 2. Obtener el usuario por su email.
    const user = await admin.auth().getUserByEmail(email);
    
    // 3. Establecer el Custom Claim.
    await admin.auth().setCustomUserClaims(user.uid, { role: 'admin' });

    logger.info(`Rol de administrador asignado a ${email} por ${request.auth?.token.email}`);
    return { result: `Rol de 'admin' asignado correctamente a ${email}.` };

  } catch (error) {
    logger.error(`Error asignando rol de admin a ${email}:`, error);
    throw new HttpsError('internal', 'Ocurrió un error al asignar el rol.');
  }
});


// --- FUNCIONES ANTERIORES (Deshabilitadas) ---

export const sendAppointmentConfirmationEmail = onDocumentCreated("appointments/{appointmentId}", (event) => {
    logger.log("Función `sendAppointmentConfirmationEmail` deshabilitada. La lógica ahora vive en una Server Action.");
    return;
});