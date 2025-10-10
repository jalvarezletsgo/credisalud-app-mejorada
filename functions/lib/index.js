"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.onAppointmentUpdate = exports.onAppointmentCreate = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const googleapis_1 = require("googleapis");
// Inicializamos Firebase para tener acceso a sus servicios
admin.initializeApp();
const db = admin.firestore();
// --- Configuración de Autenticación con Google Calendar ---
const auth = new googleapis_1.google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/calendar'],
});
const calendar = googleapis_1.google.calendar({ version: "v3", auth });
// ID del Calendario de Google donde se crearán las citas
const CALENDAR_ID = "credisaludve@gmail.com";
/**
 * Se activa al CREAR una cita.
 * 1. Crea un evento en Google Calendar (sin invitar attendees para evitar error 403).
 * 2. Envía un email de confirmación al paciente.
 */
exports.onAppointmentCreate = functions
    .region("us-central1")
    .firestore.document('appointments/{appointmentId}')
    .onCreate(async (snap, context) => {
    const appointmentData = snap.data();
    const { appointmentId } = context.params;
    functions.logger.info(`Nueva cita [${appointmentId}]`, { data: appointmentData });
    // --- 1. Lógica de Google Calendar (Corregida) ---
    try {
        const doctorName = appointmentData.doctorName;
        const patientName = `${appointmentData.patientName} ${appointmentData.patientLastName}`;
        const appointmentTimestamp = appointmentData.appointmentDate;
        const startDate = appointmentTimestamp.toDate();
        const endDate = new Date(startDate.getTime() + 60 * 60000); // 60 minutos de duración
        const event = {
            summary: `Cita CrediSalud: ${patientName}`,
            description: `Cita agendada para <b>${patientName}</b> con el Dr./Dra. <b>${doctorName}</b>.`,
            start: { dateTime: startDate.toISOString(), timeZone: "America/Caracas" },
            end: { dateTime: endDate.toISOString(), timeZone: "America/Caracas" },
            // Se elimina la línea 'attendees' para evitar el error de permisos de la cuenta de servicio.
            // La notificación al paciente se gestiona por email.
            reminders: { useDefault: false, overrides: [{ method: "email", minutes: 1440 }, { method: "popup", minutes: 60 }] },
        };
        const createdEvent = await calendar.events.insert({ calendarId: CALENDAR_ID, requestBody: event }); // se quita sendUpdates
        functions.logger.info(`Evento de Calendar creado: ${createdEvent.data.id}`);
    }
    catch (error) {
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
                },
            },
        };
        await db.collection('mail').add(mailPayload);
        functions.logger.info(`Email de confirmación encolado para cita [${appointmentId}]`);
    }
    catch (error) {
        functions.logger.error(`Error al encolar email para cita [${appointmentId}]:`, error);
    }
    return null;
});
/**
 * Se activa al ACTUALIZAR una cita.
 * 1. Si el doctor añade un presupuesto, crea una propuesta.
 * 2. Si el estado es "Atendida", envía encuesta de satisfacción.
 */
exports.onAppointmentUpdate = functions
    .region("us-central1")
    .firestore.document('appointments/{appointmentId}')
    .onUpdate(async (change, context) => {
    const newData = change.after.data();
    const oldData = change.before.data();
    const { appointmentId } = context.params;
    // --- 1. Lógica de Creación de Propuesta ---
    const newBudget = newData.budgetAmount;
    const oldBudget = oldData.budgetAmount;
    if (newBudget && newBudget !== oldBudget) {
        functions.logger.info(`Presupuesto [${newBudget}] detectado en cita [${appointmentId}]. Creando propuesta.`);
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
            functions.logger.info(`Propuesta [${proposalRef.id}] creada exitosamente.`);
        }
        catch (error) {
            functions.logger.error(`Error al crear la propuesta para la cita [${appointmentId}]:`, error);
        }
    }
    // --- 2. Lógica de Encuesta de Satisfacción ---
    const newStatus = newData.status;
    const oldStatus = oldData.status;
    if (newStatus === 'atendida' && newStatus !== oldStatus) {
        functions.logger.info(`Cita [${appointmentId}] marcada como "atendida". Enviando encuesta.`);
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
        }
        catch (error) {
            functions.logger.error(`Error al encolar encuesta para cita [${appointmentId}]:`, error);
        }
    }
    return null;
});
//# sourceMappingURL=index.js.map