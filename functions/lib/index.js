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
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendAppointmentConfirmationEmail = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const nodemailer = __importStar(require("nodemailer"));
// Inicializa la conexión con la base de datos de Firebase
admin.initializeApp();
// --- CONFIGURACIÓN DE CORREO (NODEMAILER) ---
// ¡IMPORTANTE! Guarda estas credenciales en las variables de entorno de Firebase
// para máxima seguridad. Ejecuta los siguientes comandos en tu terminal:
// firebase functions:config:set email.host="TU_SMTP_HOST"
// firebase functions:config:set email.port="TU_SMTP_PORT"
// firebase functions:config:set email.user="TU_EMAIL_USUARIO"
// firebase functions:config:set email.pass="TU_EMAIL_PASSWORD"
const emailConfig = functions.config().email;
let transporter;
if (emailConfig && emailConfig.host) {
    transporter = nodemailer.createTransport({
        host: emailConfig.host,
        port: parseInt(emailConfig.port || "587", 10),
        secure: parseInt(emailConfig.port || "587", 10) === 465,
        auth: {
            user: emailConfig.user,
            pass: emailConfig.pass,
        },
    });
}
else {
    console.warn('La configuración de Nodemailer (SMTP) no está completa. Los correos no se enviarán.');
}
/**
 *  Esta es la Cloud Function que se activa cuando se crea una nueva cita.
 *  Escucha cualquier nuevo documento en la colección /appointments/{appointmentId}
 */
exports.sendAppointmentConfirmationEmail = functions.firestore
    .document('appointments/{appointmentId}')
    .onCreate(async (snap, context) => {
    // 1. Obtiene los datos de la cita recién creada.
    const appointmentData = snap.data();
    if (!appointmentData) {
        console.error('No se encontraron datos en la cita creada.');
        return;
    }
    const patientEmail = appointmentData.patientEmail;
    if (!patientEmail) {
        console.error('La cita no tiene un correo de paciente. No se puede enviar la confirmación.');
        return;
    }
    // 2. Formatea los datos para que sean fáciles de leer en el correo.
    const appointmentDate = appointmentData.appointmentDate.toDate();
    const formattedDate = appointmentDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = appointmentDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });
    // 3. Construye el correo con la gamificación del CrediPulso.
    const mailOptions = {
        from: {
            name: 'CrediPulso',
            address: 'citas@credisaludve.com' // Tu dirección de correo verificada
        },
        to: patientEmail,
        subject: `✅ Tu Cita con ${appointmentData.doctorName} está Confirmada`,
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="https://firebasestorage.googleapis.com/v0/b/credipulso-b5863.appspot.com/o/logo.png?alt=media&token=e2384a51-93b5-419b-8531-e40854c6c518" alt="CrediPulso Logo" style="width: 150px;"/>
            </div>
            <h1 style="color: #2c3e50; text-align: center;">¡Cita Confirmada!</h1>
            <p style="font-size: 16px;">Hola ${appointmentData.patientName},</p>
            <p style="font-size: 16px;">Tu cita ha sido agendada con éxito. Aquí están los detalles:</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
                <p><strong>Doctor:</strong> ${appointmentData.doctorName}</p>
                <p><strong>Especialidad:</strong> ${appointmentData.specialty}</p>
                <p><strong>Fecha:</strong> ${formattedDate}</p>
                <p><strong>Hora:</strong> ${formattedTime}</p>
                <p><strong>Tipo:</strong> ${appointmentData.consultationType}</p>
            </div>

            <hr style="margin: 25px 0;">

            <div style="text-align: center;">
                <h2 style="color: #3498db;">Cuida tu CrediPulso ❤️</h2>
                <p style="font-size: 16px;">Tu CrediPulso inicial es de <strong>100 latidos</strong>. ¡Está en su máximo potencial!</p>
                <p style="color: #7f8c8d; font-size: 14px;">
                    Asistir a tus citas mantiene tu ritmo cardíaco fuerte. 
                    No asistir o cancelar a última hora podría bajar tu pulso, afectando tu acceso a futuros créditos y beneficios.
                </p>
                <a href="#" style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Ver mi CrediPulso</a>
            </div>
        </div>
      `,
    };
    // 4. Envía el correo usando Nodemailer.
    try {
        if (!transporter) {
            console.error('Error: El transportador de Nodemailer no está configurado. El correo no puede ser enviado.');
            return;
        }
        await transporter.sendMail(mailOptions);
        console.log(`Correo de confirmación enviado exitosamente a ${patientEmail}`);
    }
    catch (error) {
        console.error('Error al enviar el correo de confirmación con Nodemailer:', error);
    }
});
//# sourceMappingURL=index.js.map