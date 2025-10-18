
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
// ADVERTENCIA: Solución temporal para desarrollo. NO USAR EN PRODUCCIÓN.
// Reemplaza estos valores con tus credenciales SMTP reales.
const hardcodedEmailConfig = {
    host: "smtp.example.com",
    port: 587,
    secure: false,
    user: "apikey",
    pass: "TU_API_KEY_O_PASSWORD_SMTP", // Tu contraseña o API Key
};
let transporter;
if (hardcodedEmailConfig && hardcodedEmailConfig.host !== "smtp.example.com") {
    transporter = nodemailer.createTransport({
        host: hardcodedEmailConfig.host,
        port: hardcodedEmailConfig.port,
        secure: hardcodedEmailConfig.port === 465,
        auth: {
            user: hardcodedEmailConfig.user,
            pass: hardcodedEmailConfig.pass,
        },
    });
}
else {
    console.warn('La configuración de Nodemailer (SMTP) no está completa o sigue usando valores de ejemplo. Los correos no se enviarán. Por favor, edita functions/src/index.ts');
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
    // CORRECCIÓN: El campo `appointmentDate` es un objeto Timestamp de Firestore.
    // Necesitamos usar el método `toDate()` para convertirlo a un objeto Date de JavaScript.
    const appointmentDate = appointmentData.appointmentDate.toDate();
    const formattedDate = appointmentDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = appointmentDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });
    // 3. Construye el correo con la gamificación del CrediPulso.
    const mailOptions = {
        from: {
            name: 'CrediSalud', // Cambiado a un nombre más general
            address: 'citas@credisaludve.com' // Tu dirección de correo verificada
        },
        to: patientEmail,
        subject: `✅ ¡Tu Cita con ${appointmentData.doctorName} está Confirmada!`,
        html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="https://firebasestorage.googleapis.com/v0/b/credipulso-b5863.appspot.com/o/logo.png?alt=media&token=e2384a51-93b5-419b-8531-e40854c6c518" alt="CrediSalud Logo" style="width: 150px;"/>
            </div>
            <h1 style="color: #2c3e50; text-align: center;">¡Cita Agendada con Éxito!</h1>
            <p style="font-size: 16px;">Hola ${appointmentData.patientName},</p>
            <p style="font-size: 16px;">Gracias por unirte a la comunidad CrediSalud. Hemos confirmado tu cita. Aquí están los detalles:</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
                <p><strong>Doctor:</strong> ${appointmentData.doctorName}</p>
                <p><strong>Especialidad:</strong> ${appointmentData.specialty}</p>
                <p><strong>Fecha:</strong> ${formattedDate}</p>
                <p><strong>Hora:</strong> ${formattedTime}</p>
                <p><strong>Tipo:</strong> ${appointmentData.consultationType}</p>
            </div>

            <hr style="margin: 25px 0;">

            <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
                <h2 style="color: #3498db;">¡Felicidades! Has activado tu CrediPulso ❤️</h2>
                <p style="font-size: 16px;">Tu CrediPulso inicial por agendar es de <strong>+10 puntos</strong>. ¡Estás en camino a grandes beneficios!</p>
                <p style="color: #7f8c8d; font-size: 14px;">
                    <b>Asistir</b> a tu cita te dará <strong>+30 puntos</strong>, fortaleciendo tu pulso.
                    <br>
                    <b>No asistir</b> o cancelar a última hora restará <strong>-50 puntos</strong>.
                </p>
                <p style="margin-top: 15px; font-size: 14px;">Un CrediPulso saludable te da acceso a mejores condiciones de financiamiento y recompensas exclusivas.</p>
                <a href="#" style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Descubre más sobre CrediPulso</a>
            </div>
        </div>
      `,
    };
    // 4. Envía el correo usando Nodemailer.
    try {
        if (!transporter) {
            console.error('Error: El transportador de Nodemailer no está configurado. El correo no puede ser enviado. Revisa las credenciales en functions/src/index.ts');
            return;
        }
        await transporter.sendMail(mailOptions);
        console.log(`Correo de confirmación de cita enviado exitosamente a ${patientEmail}`);
    }
    catch (error) {
        console.error('Error al enviar el correo de confirmación con Nodemailer:', error);
    }
});
//# sourceMappingURL=index.js.map
