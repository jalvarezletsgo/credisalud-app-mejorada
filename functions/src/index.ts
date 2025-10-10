
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import { google } from "googleapis";

// Inicializamos Firebase para tener acceso a sus servicios
admin.initializeApp();
const db = admin.firestore();

// --- Configuración de Autenticación con Google Calendar ---
const auth = new google.auth.GoogleAuth({
  scopes: ['https://www.googleapis.com/auth/calendar'],
});
const calendar = google.calendar({ version: "v3", auth });

// ID del Calendario de Google donde se crearán las citas
const CALENDAR_ID = "credisaludve@gmail.com";

// --- Constantes de Gamificación ---
const PUNTOS_POR_CREAR_CITA = 10;
const PUNTOS_POR_CONFIRMAR_ASISTENCIA = 15;
const PUNTOS_ASISTENCIA_PUNTUAL = 30;
const PUNTOS_VALORACION_POST_CONSULTA = 20;

/**
 * Se activa al CREAR una cita.
 * 1. Crea un evento en Google Calendar.
 * 2. Envía un email de confirmación al paciente.
 * 3. Otorga puntos de Credi-Pulso al paciente.
 */
export const onAppointmentCreate = functions
  .region("us-central1")
  .firestore.document('appointments/{appointmentId}')
  .onCreate(async (snap, context) => {
    const appointmentData = snap.data();
    const { appointmentId } = context.params;
    functions.logger.info(`Nueva cita [${appointmentId}]`, { data: appointmentData });

    // --- 1. Lógica de Google Calendar ---
    try {
      const doctorName = appointmentData.doctorName;
      const patientName = `${appointmentData.patientName} ${appointmentData.patientLastName}`;
      const appointmentTimestamp = appointmentData.appointmentDate;
      const startDate = appointmentTimestamp.toDate();
      const endDate = new Date(startDate.getTime() + 60 * 60000);

      const event = {
        summary: `Cita CrediSalud: ${patientName}`,
        description: `Cita para <b>${patientName}</b> con <b>${doctorName}</b>.`,
        start: { dateTime: startDate.toISOString(), timeZone: "America/Caracas" },
        end: { dateTime: endDate.toISOString(), timeZone: "America/Caracas" },
        reminders: { useDefault: false, overrides: [{ method: "email", minutes: 1440 }, { method: "popup", minutes: 60 }] },
      };

      const createdEvent = await calendar.events.insert({ calendarId: CALENDAR_ID, requestBody: event });
      functions.logger.info(`Evento de Calendar creado: ${createdEvent.data.id}`);

    } catch (error) {
      functions.logger.error(`Error al crear evento en Calendar para cita [${appointmentId}]:`, error);
    }

    // --- 2. Lógica de Email de Confirmación ---
    try {
        const mailPayload = {
            to: [appointmentData.patientEmail],
            template: {
                name: 'confirmacion_cita', 
                data: {
                    patientName: appointmentData.patientName,
                    doctorName: appointmentData.doctorName,
                    date: new Date(appointmentData.appointmentDate.seconds * 1000).toLocaleDateString('es-VE'),
                    time: new Date(appointmentData.appointmentDate.seconds * 1000).toLocaleTimeString('es-VE'),
                    appointmentId: appointmentId,
                    confirmation_url: `https://credisalud-agenda.web.app/confirm-appointment/${appointmentId}`
                },
            },
        };
        await db.collection('mail').add(mailPayload);
        functions.logger.info(`Email de confirmación encolado para cita [${appointmentId}]`);

    } catch (error) {
        functions.logger.error(`Error al encolar email para cita [${appointmentId}]:`, error);
    }

    // --- 3. Lógica de Gamificación: Otorgar Credi-Pulso ---
    const patientUid = appointmentData.patientUid;
    if (patientUid) {
        try {
            const profileRef = db.collection('profiles').doc(patientUid);
            const increment = admin.firestore.FieldValue.increment(PUNTOS_POR_CREAR_CITA);

            await profileRef.update({ crediPulse: increment });

            await profileRef.collection('crediPulseHistory').add({
                points: PUNTOS_POR_CREAR_CITA,
                action: 'crear_cita',
                description: `Gana ${PUNTOS_POR_CREAR_CITA} puntos por agendar una cita.`,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
                relatedAppointmentId: appointmentId,
            });

            functions.logger.info(`+${PUNTOS_POR_CREAR_CITA} Credi-Pulso otorgados a [${patientUid}] por cita [${appointmentId}]`);

        } catch (error) {
            functions.logger.error(`Error al otorgar Credi-Pulso a [${patientUid}] por cita [${appointmentId}]:`, error);
        }
    }


    return null;
  });

/**
 * Se activa al ACTUALIZAR una cita.
 */
export const onAppointmentUpdate = functions
    .region("us-central1")
    .firestore.document('appointments/{appointmentId}')
    .onUpdate(async (change, context) => {
        const newData = change.after.data();
        const oldData = change.before.data();
        const { appointmentId } = context.params;
        const patientUid = newData.patientUid;

        // --- Lógica de Creación de Propuesta ---
        const newBudget = newData.budgetAmount;
        const oldBudget = oldData.budgetAmount;
        
        if (newBudget && newBudget !== oldBudget) {
            functions.logger.info(`Presupuesto [${newBudget}] detectado. Creando propuesta.`);
            const credisaludFee = newBudget * 0.15;
            const totalAmount = newBudget + credisaludFee;

            const proposalPayload = {
                appointmentId: appointmentId,
                patientUid: newData.patientUid,
                vendedorUid: newData.vendedorUid || null, 
                monto_doctor: newBudget,
                monto_credisalud: credisaludFee,
                monto_total: totalAmount,
                status: 'pendiente_aprobacion_interna', 
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            };
            try {
                const proposalRef = await db.collection('proposals').add(proposalPayload);
                functions.logger.info(`Propuesta [${proposalRef.id}] creada.`);
            } catch (error) {
                functions.logger.error(`Error al crear propuesta para cita [${appointmentId}]:`, error);
            }
        }

        const newStatus = newData.status;
        const oldStatus = oldData.status;

        // --- Lógica de Gamificación por CONFIRMACIÓN de Asistencia ---
        if (newStatus === 'confirmed' && newStatus !== oldStatus) {
            functions.logger.info(`Cita [${appointmentId}] marcada como "confirmada". Otorgando puntos.`);
             if(patientUid) {
                try {
                    const profileRef = db.collection('profiles').doc(patientUid);
                    await profileRef.update({ 
                        crediPulse: admin.firestore.FieldValue.increment(PUNTOS_POR_CONFIRMAR_ASISTENCIA) 
                    });
                     await profileRef.collection('crediPulseHistory').add({
                        points: PUNTOS_POR_CONFIRMAR_ASISTENCIA,
                        action: 'asistencia_confirmada',
                        description: `Gana ${PUNTOS_POR_CONFIRMAR_ASISTENCIA} puntos por confirmar tu asistencia.`,
                        timestamp: admin.firestore.FieldValue.serverTimestamp(),
                        relatedAppointmentId: appointmentId,
                    });
                    functions.logger.info(`+${PUNTOS_POR_CONFIRMAR_ASISTENCIA} Credi-Pulso a [${patientUid}] por confirmar cita [${appointmentId}]`);
                } catch(error) {
                     functions.logger.error(`Error al otorgar Credi-Pulso por confirmar asistencia a [${patientUid}]`, error);
                }
            }
        }
        
        // --- Lógica de Encuesta de Satisfacción y Gamificación por Asistencia EFECTIVA ---
        if (newStatus === 'atendida' && newStatus !== oldStatus) {
            functions.logger.info(`Cita [${appointmentId}] marcada como "atendida".`);
            
            // Enviar encuesta
            const mailPayload = {
                to: [newData.patientEmail],
                template: {
                    name: 'encuesta_satisfaccion', 
                    data: {
                        patientName: newData.patientName,
                        doctorName: newData.doctorName,
                        appointmentId: appointmentId, 
                    },
                },
            };
            try {
                await db.collection('mail').add(mailPayload);
                functions.logger.info(`Email de encuesta encolado para cita [${appointmentId}].`);
            } catch (error) {
                functions.logger.error(`Error al encolar encuesta para cita [${appointmentId}]:`, error);
            }

            // Otorgar puntos por asistencia
            if(patientUid) {
                try {
                    const profileRef = db.collection('profiles').doc(patientUid);
                    await profileRef.update({ 
                        crediPulse: admin.firestore.FieldValue.increment(PUNTOS_ASISTENCIA_PUNTUAL),
                        appointmentsAttended: admin.firestore.FieldValue.increment(1)
                    });
                     await profileRef.collection('crediPulseHistory').add({
                        points: PUNTOS_ASISTENCIA_PUNTUAL,
                        action: 'asistencia_efectiva',
                        description: `Gana ${PUNTOS_ASISTENCIA_PUNTUAL} puntos por asistir a tu cita.`,
                        timestamp: admin.firestore.FieldValue.serverTimestamp(),
                        relatedAppointmentId: appointmentId,
                    });
                    functions.logger.info(`+${PUNTOS_ASISTENCIA_PUNTUAL} Credi-Pulso otorgados a [${patientUid}] por asistencia a cita [${appointmentId}]`);
                } catch(error) {
                     functions.logger.error(`Error al otorgar Credi-Pulso por asistencia a [${patientUid}]`, error);
                }
            }
        }
        
        // --- Lógica de Notificación de Reprogramación ---
        const newDate = newData.appointmentDate.toMillis();
        const oldDate = oldData.appointmentDate.toMillis();
        const newDoctor = newData.selectedDoctorId;
        const oldDoctor = oldData.selectedDoctorId;

        if ((newDate !== oldDate || newDoctor !== oldDoctor) && newData.status !== 'cancelled') {
            functions.logger.info(`Cita [${appointmentId}] ha sido reprogramada. Enviando notificación.`);
            
            const mailPayload = {
                to: [newData.patientEmail],
                template: {
                    name: 'reprogramacion_cita', 
                    data: {
                        patientName: `${newData.patientName} ${newData.patientLastName}`,
                        doctorName: newData.doctorName,
                        date: new Date(newDate).toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long' }),
                        time: new Date(newDate).toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' }),
                        appointmentId: appointmentId,
                        // **ACTUALIZACIÓN**: Apuntar a la nueva ruta no conflictiva
                        confirmation_url: `https://credisalud-agenda.web.app/confirm-appointment/${appointmentId}`
                    },
                },
            };
             try {
                await db.collection('mail').add(mailPayload);
                functions.logger.info(`Email de reprogramación con confirmación encolado para cita [${appointmentId}].`);
            } catch (error) {
                functions.logger.error(`Error al encolar correo de reprogramación para cita [${appointmentId}]:`, error);
            }
        }

        // --- Lógica de Penalización por Inasistencia ---
        if (newStatus === 'cancelled' && oldStatus !== 'cancelled' && newData.cancellationType === 'no_show') {
            functions.logger.info(`Cita [${appointmentId}] marcada como "inasistencia". Penalizando Credi-Pulso.`);
            if (patientUid) {
                try {
                    const profileRef = db.collection('profiles').doc(patientUid);
                    await profileRef.update({ 
                        crediPulse: admin.firestore.FieldValue.increment(-50), // Regla del manifiesto
                        appointmentsMissed: admin.firestore.FieldValue.increment(1)
                    });
                    await profileRef.collection('crediPulseHistory').add({
                        points: -50,
                        action: 'inasistencia_cita',
                        description: `Pierdes 50 puntos por no asistir a una cita confirmada.`,
                        timestamp: admin.firestore.FieldValue.serverTimestamp(),
                        relatedAppointmentId: appointmentId,
                    });
                    functions.logger.info(`-50 Credi-Pulso a [${patientUid}] por inasistencia a cita [${appointmentId}]`);
                } catch(error) {
                    functions.logger.error(`Error al penalizar Credi-Pulso por inasistencia a [${patientUid}]`, error);
                }
            }
        }


        return null;
    });

/**
 * Elimina un usuario de forma segura (Auth y Firestore).
 * Solo puede ser invocado por un Administrador.
 */
export const deleteUser = functions
  .region("us-central1")
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "Autenticación requerida."
      );
    }

    const callerUid = context.auth.uid;
    const callerProfile = await db.collection("profiles").doc(callerUid).get();
    if (!callerProfile.exists || callerProfile.data()?.role !== "admin") {
      throw new functions.https.HttpsError(
        "permission-denied",
        "No tienes permisos de administrador."
      );
    }

    const targetUid = data.uid;
    if (!targetUid || typeof targetUid !== 'string') {
         throw new functions.https.HttpsError(
        "invalid-argument",
        "El UID del usuario a eliminar es inválido."
      );
    }
    
    if (callerUid === targetUid) {
         throw new functions.https.HttpsError(
        "permission-denied",
        "No puedes eliminar tu propia cuenta de administrador."
      );
    }

    functions.logger.warn(`Admin [${callerUid}] iniciando borrado del usuario [${targetUid}]`);

    try {
      await admin.auth().deleteUser(targetUid);
      functions.logger.info(`Usuario [${targetUid}] eliminado de Firebase Auth.`);

      await db.collection("profiles").doc(targetUid).delete();
      functions.logger.info(`Perfil [${targetUid}] eliminado de Firestore.`);

      return { success: true, message: `Usuario ${targetUid} eliminado con éxito.` };

    } catch (error: any) {
       functions.logger.error(`Error al eliminar al usuario ${targetUid}:`, error);
       if (error.code === 'auth/user-not-found') {
            // Si el usuario no existe en Auth, intentamos borrar solo el perfil de Firestore.
            await db.collection("profiles").doc(targetUid).delete();
            functions.logger.warn(`Usuario [${targetUid}] no encontrado en Auth, pero perfil de Firestore eliminado.`);
            return { success: true, message: `Usuario ${targetUid} no encontrado en Auth, pero perfil de Firestore eliminado.` };
       }
       throw new functions.https.HttpsError(
        "internal",
        "Ocurrió un error interno al intentar eliminar el usuario."
      );
    }
  });

  /**
   * Otorga puntos por valoración post-consulta
   */
  export const onReviewCreate = functions.firestore
    .document('reviews/{reviewId}')
    .onCreate(async (snap, context) => {
        const reviewData = snap.data();
        const patientUid = reviewData.patientUid;
        const { reviewId } = context.params;

        if(patientUid) {
            try {
                const profileRef = db.collection('profiles').doc(patientUid);
                await profileRef.update({ crediPulse: admin.firestore.FieldValue.increment(PUNTOS_VALORACION_POST_CONSULTA) });

                await profileRef.collection('crediPulseHistory').add({
                    points: PUNTOS_VALORACION_POST_CONSULTA,
                    action: 'valoracion_post_consulta',
                    description: `Gana ${PUNTOS_VALORACION_POST_CONSULTA} puntos por valorar tu consulta.`,
                    timestamp: admin.firestore.FieldValue.serverTimestamp(),
                    relatedReviewId: reviewId,
                });
                functions.logger.info(`+${PUNTOS_VALORACION_POST_CONSULTA} Credi-Pulso a [${patientUid}] por reseña [${reviewId}]`);
            } catch(error) {
                functions.logger.error(`Error al otorgar puntos por reseña a [${patientUid}]`, error);
            }
        }
        return null;
    });
