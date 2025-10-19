'use server';

import { google } from 'googleapis';
import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // Import db instance
import * as nodemailer from 'nodemailer'; // Importar Nodemailer

// Define the structure of an appointment from your app
interface Appointment {
  id: string; // ID is now mandatory
  patientName: string;
  doctorName: string;
  specialty: string;
  appointmentDate: Date | Timestamp;
  googleEventId?: string; // Optional: The ID of the Google Calendar event
}

// Define la estructura completa de los datos que la función de correo necesita
interface AppointmentEmailData {
    patientEmail?: string;
    patientName?: string;
    doctorName?: string;
    specialty?: string;
    appointmentDate: Date;
    consultationType?: string;
}

// NUEVA INTERFAZ PARA CORREO DE PRESUPUESTO
interface ProposalEmailData {
    patientEmail?: string;
    patientName?: string;
    totalAmount: number;
    initialPayment: number;
    amountToFinance: number;
    suggestedMonths: number;
    monthlyPayment: number;
    adminFee: number; // NUEVO: Gasto Administrativo
    treatmentDescription?: string;
    ccEmail?: string;
}

// NUEVA INTERFAZ PARA CORREO DE MARKETING MASIVO
interface MarketingEmailData {
    patientEmail?: string;
    patientName?: string;
    imageUrl?: string; // URL de la imagen de la campaña
}


const capitalizeName = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

const emailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: {
        user: "citas@credisaludve.com",
        pass: "Clinica*25",
    },
};

// --- NUEVA ACCIÓN DE SERVIDOR PARA CAMPAÑAS DE MARKETING ---
export async function sendMarketingCampaignEmail(data: MarketingEmailData) {
    const { patientEmail, patientName, imageUrl } = data;

    if (!patientEmail) {
        return { success: false, error: 'El correo del destinatario es requerido.' };
    }

    const transporter = nodemailer.createTransport(emailConfig);
    const capitalizedPatientName = capitalizeName(patientName || 'miembro de CrediSalud');
    
    const finalImageUrl = imageUrl || "https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/web.PNG?alt=media&token=3f692d00-2a45-471e-b65a-bc9ce861dad8";


    const mailOptions: nodemailer.SendMailOptions = {
        from: { 
            name: 'Equipo CrediSalud', 
            address: emailConfig.auth.user
        },
        to: patientEmail,
        subject: `Financia tu bienestar en cómodas cuotas con CrediSalud`,
        html: `
<table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#f0f9ff;">
    <tr>
        <td align="center" style="padding:20px;">
            <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                <!-- LOGO -->
                <tr>
                    <td align="center" style="padding: 25px 20px;">
                        <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" width="160">
                    </td>
                </tr>
                <!-- IMAGEN PRINCIPAL -->
                <tr>
                    <td align="center" style="padding: 0 20px;">
                         <img src="${finalImageUrl}" data-ai-hint="smiling doctor phone" alt="Cuida tu salud y paga en cuotas" style="width:100%; height:auto; border-radius:10px; display:block;">
                    </td>
                </tr>
                <!-- CONTENIDO -->
                <tr>
                    <td style="padding: 30px 40px; font-family: Arial, sans-serif; text-align:center;">
                        <h1 style="color: #158576; font-size:28px; margin:0 0 15px 0;">Tu bienestar no puede esperar</h1>
                        <p style="font-size: 16px; line-height: 1.6; color: #555;">Hola ${capitalizedPatientName},</p>
                        <p style="font-size: 16px; line-height: 1.6; color: #555;">En CrediSalud, creemos que acceder a los mejores especialistas no debería ser complicado. Agenda tu consulta, procedimiento o tratamiento hoy y págalo en cómodas cuotas adaptadas a ti.</p>
                        
                        <!-- CALL TO ACTION -->
                        <div style="margin-top: 30px;">
                            <a href="https://www.credisaludve.com/login" style="display: inline-block; background-color: #10b981; color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">Descubre Especialistas y Agenda tu Cita</a>
                        </div>
                    </td>
                </tr>
                 <!-- FOOTER -->
                <tr>
                    <td style="padding: 20px 40px; text-align: center; font-family: Arial, sans-serif; font-size: 12px; color: #999; border-top: 1px solid #e0e0e0;">
                        <p>Copyright © 2025 CrediSalud. Todos los derechos reservados.</p>
                        <p>
                            <a href="#" style="color: #999; text-decoration: none;">Instagram</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">Facebook</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">TikTok</a>
                        </p>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de marketing:", error);
        return { success: false, error: error.message };
    }
}


// --- ACCIÓN DE SERVIDOR PARA ENVIAR CORREO DE PROPUESTA ---
export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee, treatmentDescription, ccEmail } = proposalData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(emailConfig);
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions: nodemailer.SendMailOptions = {
        from: { 
            name: 'Planes CrediSalud', 
            address: emailConfig.auth.user
        },
        to: patientEmail,
        subject: `¡${capitalizedPatientName}, tu plan de bienestar está listo!`,
        html: `
<table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#f2f3f5;">
    <tr>
        <td align="center">
            <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color:#ffffff; margin:20px 0;">
                <!-- LOGO -->
                <tr>
                    <td align="center" style="padding: 20px 0;">
                        <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" width="150">
                    </td>
                </tr>
                <!-- CONTENT -->
                <tr>
                    <td style="padding: 20px 40px; font-family: Arial, sans-serif;">
                        <!-- STEP INDICATOR -->
                        <p style="text-align:center; font-size:14px; color:#555; margin-bottom:20px; border:1px solid #ddd; padding:8px 12px; border-radius: 20px; display:inline-block; margin-left:auto; margin-right:auto;">
                            <b>Paso 3 de 5:</b> Tu Propuesta Financiera
                        </p>

                        <h1 style="color: #2c3e50; text-align: center; font-size:24px;">¡Estás a un solo paso de tu mejor versión!</h1>
                        <p style="font-size: 16px; color: #555;">Hola ${capitalizedPatientName},</p>
                        <p style="font-size: 16px; line-height: 1.6; color: #555;">Basado en la valoración de tu especialista, hemos preparado el presupuesto para tu plan de bienestar. Este es un paso crucial en tu viaje. ¡Ya casi lo logras!</p>
                        
                        ${treatmentDescription ? `
                        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px;">
                            <h3 style="color: #2c3e50; margin-top:0; font-size:18px;">Descripción del Tratamiento</h3>
                            <p style="font-size: 14px; line-height: 1.6; color: #555;">${treatmentDescription.replace(/\n/g, '<br>')}</p>
                        </div>` : ''}

                        <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 5px solid #3498db; margin-top: 25px;">
                            <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto Total del Plan: <strong style="float: right; color: #2c3e50;">${formatCurrency(totalAmount)}</strong></p>
                            <p style="margin: 5px 0; font-size: 14px; color: #777;">+ G. Admin (4%): <strong style="float: right; color: #777;">${formatCurrency(adminFee)}</strong> <em style="font-size:12px; display:block; text-align:right;">(A pagar al formalizar)</em></p>
                            <div style="clear:both;"></div>
                            <p style="margin: 15px 0; font-size: 16px; color: #555; border-top: 1px solid #ddd; padding-top: 15px;">Pago Inicial Requerido: <strong style="float: right; color: #16a085; font-size: 18px;">${formatCurrency(initialPayment)}</strong></p>
                            <div style="clear:both;"></div>
                            <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto a Financiar: <strong style="float: right; color: #2c3e50;">${formatCurrency(amountToFinance)}</strong></p>
                            <div style="clear:both;"></div>
                            <p style="margin: 5px 0; font-size: 16px; color: #555;">Cuota Mensual Sugerida: <strong style="float: right; color: #2c3e50;">${formatCurrency(monthlyPayment)} x ${suggestedMonths} meses</strong></p>
                            <div style="clear:both;"></div>
                        </div>

                        <!-- CALL TO ACTION -->
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="https://www.credisaludve.com/dashboard" style="display: inline-block; background-color: #e67e22; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">Aprobar y Formalizar mi Plan</a>
                        </div>
                    </td>
                </tr>
                 <!-- FOOTER -->
                <tr>
                    <td style="padding: 20px 40px; text-align: center; font-family: Arial, sans-serif; font-size: 12px; color: #999;">
                        <p>Copyright © 2025 CrediSalud. Todos los derechos reservados.</p>
                        <p>
                            <a href="#" style="color: #999; text-decoration: none;">Instagram</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">Facebook</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">TikTok</a>
                        </p>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
        `,
    };
    
    if (ccEmail) {
        mailOptions.cc = ccEmail;
    }

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de propuesta:", error);
        return { success: false, error: error.message };
    }
}


// --- ACCIÓN DE SERVIDOR PARA ENVIAR CORREO DE CONFIRMACIÓN DE CITA ---
export async function sendAppointmentConfirmationEmail(appointmentData: AppointmentEmailData) {
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType } = appointmentData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(emailConfig);
    
    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    // --- LÓGICA PARA EL ENLACE DE GOOGLE CALENDAR ---
    const startDate = new Date(appointmentDate);
    const endDate = new Date(startDate.getTime() + 45 * 60000); // Asume 45 min de duración
    const formatGoogleDate = (date: Date) => date.toISOString().replace(/-|:|\.\d{3}/g, '');

    const googleCalendarLink = new URL('https://www.google.com/calendar/render');
    googleCalendarLink.searchParams.append('action', 'TEMPLATE');
    googleCalendarLink.searchParams.append('text', `Cita CrediSalud: ${specialty} con Dr. ${doctorName}`);
    googleCalendarLink.searchParams.append('dates', `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`);
    googleCalendarLink.searchParams.append('details', `Detalles de tu cita de ${specialty} con el Dr. ${doctorName}. ¡Recuerda ser puntual!`);
    googleCalendarLink.searchParams.append('location', 'Consultorio CrediSalud (ver detalles en la app)');


    const mailOptions = {
        from: { 
            name: 'CrediSalud', 
            address: emailConfig.auth.user
        },
        to: patientEmail,
        subject: `✅ ¡Felicidades! Has dado un paso crucial hacia tu bienestar`,
        html: `
<table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#f2f3f5;">
    <tr>
        <td align="center">
            <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color:#ffffff; margin:20px 0;">
                <!-- LOGO -->
                <tr>
                    <td align="center" style="padding: 20px 0;">
                        <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" width="150">
                    </td>
                </tr>
                <!-- CONTENT -->
                <tr>
                    <td style="padding: 20px 40px; font-family: Arial, sans-serif;">
                        <!-- STEP INDICATOR -->
                         <p style="text-align:center; font-size:14px; color:#555; margin-bottom:20px; border:1px solid #ddd; padding:8px 12px; border-radius: 20px; display:inline-block; margin-left:auto; margin-right:auto;">
                            <b>Paso 2 de 5:</b> Tu Cita de Valoración
                        </p>
                        
                        <h1 style="color: #2c3e50; text-align: center; font-size:24px;">¡Felicidades, ${capitalizedPatientName}! Has agendado tu cita.</h1>
                        <p style="font-size: 16px; line-height: 1.6; color: #555;">Este es un paso muy importante en tu viaje hacia tu nueva versión. Confirmar tu cita de valoración es la decisión clave para comenzar.</p>
                        
                        <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; border-left: 5px solid #10b981; margin-top:25px;">
                            <p style="margin: 5px 0; color: #555;"><strong>Doctor:</strong> ${doctorName || 'N/A'}</p>
                            <p style="margin: 5px 0; color: #555;"><strong>Especialidad:</strong> ${specialty || 'N/A'}</p>
                            <p style="margin: 5px 0; color: #555;"><strong>Fecha:</strong> ${formattedDate}</p>
                            <p style="margin: 5px 0; color: #555;"><strong>Hora:</strong> ${formattedTime}</p>
                            <p style="margin: 5px 0; color: #555;"><strong>Tipo:</strong> ${consultationType ? consultationType.charAt(0).toUpperCase() + consultationType.slice(1) : 'N/A'}</p>
                        </div>

                         <!-- CALL TO ACTION: AÑADIR A CALENDARIO -->
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${googleCalendarLink.toString()}" target="_blank" style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">Añadir a mi Google Calendar</a>
                        </div>
                        <p style="text-align:center; font-size:12px; color:#777; margin-top:-15px;">Recibirás recordatorios 24h y 5h antes de tu cita.</p>

                        <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px; margin-top:25px;">
                            <h2 style="color: #3498db; margin-top:0; font-size:20px;">Tu CrediPulso se ha fortalecido ❤️</h2>
                            <p style="font-size: 16px; color: #555;">Has ganado <strong>+10 puntos</strong> por agendar. ¡Y esto es solo el comienzo!</p>
                            <p style="color: #7f8c8d; font-size: 14px; line-height:1.5;">
                                <b>Asistir puntualmente</b> a tu cita te dará <strong>+30 puntos</strong>, fortaleciendo aún más tu pulso.
                                <br>
                                Recuerda que no asistir o cancelar a última hora restará <strong>-50 puntos</strong>.
                            </p>
                        </div>

                        <div style="text-align: center; margin-top: 30px;">
                             <h3 style="color: #2c3e50; font-size:18px;">¿Qué sigue? El Paso 3...</h3>
                             <p style="font-size: 16px; line-height: 1.6; color: #555;">Después de tu consulta, recibirás el presupuesto de tu plan. Estamos ansiosos por ayudarte a armar tu plan financiero. </p>
                             <p style="font-size: 18px; font-weight: bold; margin-top: 15px; color: #16a085;">¡TE ESPERAMOS!</p>
                        </div>
                    </td>
                </tr>
                 <!-- FOOTER -->
                <tr>
                    <td style="padding: 20px 40px; text-align: center; font-family: Arial, sans-serif; font-size: 12px; color: #999;">
                        <p>Copyright © 2025 CrediSalud. Todos los derechos reservados.</p>
                        <p>
                            <a href="#" style="color: #999; text-decoration: none;">Instagram</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">Facebook</a> &bull; 
                            <a href="#" style="color: #999; text-decoration: none;">TikTok</a>
                        </p>
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de confirmación:", error);
        return { success: false, error: error.message };
    }
}


// --- ACTION TO SYNC (CREATE/UPDATE) A GOOGLE CALENDAR EVENT ---
export async function syncGoogleCalendarEvent(appointment: Appointment) {
    // --- INICIO: SOLUCIÓN TEMPORAL DE CREDENCIALES (NO USAR EN PRODUCCIÓN) ---
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1-fI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";
    // --- FIN: SOLUCIÓN TEMPORAL DE CREDENCIALES ---

    if (!serviceAccountEmail || !privateKey) {
        const errorMsg = 'Las credenciales de la cuenta de servicio de Google no están configuradas en el servidor.';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }

    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: serviceAccountEmail,
            private_key: privateKey.replace(/\\n/g, '\n'),
        },
        scopes: ['https://www.googleapis.com/auth/calendar', 'https://www.googleapis.com/auth/calendar.events'],
    });

    const calendar = google.calendar({ version: 'v3', auth });

    // CORRECCIÓN: Lógica de conversión de fecha robustecida
    const startDate = appointment.appointmentDate instanceof Timestamp
        ? appointment.appointmentDate.toDate()
        : new Date(appointment.appointmentDate);

    // Si después de la conversión la fecha no es válida, detenemos la ejecución.
    if (isNaN(startDate.getTime())) {
        const errorMsg = "La fecha de la cita proporcionada no es válida.";
        console.error(errorMsg, "Valor recibido:", appointment.appointmentDate);
        return { success: false, error: errorMsg };
    }

    const endDate = new Date(startDate.getTime() + 45 * 60000);

    const eventDetails = {
        summary: `Cita: ${appointment.patientName} - Dr. ${appointment.doctorName}`,
        description: `Especialidad: ${appointment.specialty}\nID de la Cita en App: ${appointment.id}`,
        start: { dateTime: startDate.toISOString(), timeZone: 'America/Caracas' },
        end: { dateTime: endDate.toISOString(), timeZone: 'America/Caracas' },
    };

    try {
        let googleEvent;
        if (appointment.googleEventId) {
            // If event ID exists, update it
            googleEvent = await calendar.events.update({
                calendarId: 'primary',
                eventId: appointment.googleEventId,
                requestBody: eventDetails,
            });
        } else {
            // Otherwise, create a new event
            googleEvent = await calendar.events.insert({
                calendarId: 'primary',
                requestBody: eventDetails,
            });
        }

        const eventId = googleEvent.data.id;
        if (!eventId) {
            throw new Error("No event ID returned from Google Calendar API.");
        }

        // If the local appointment doesn't have the eventId, update it in Firestore
        if (!appointment.googleEventId) {
            const appointmentRef = doc(db, 'appointments', appointment.id);
            await updateDoc(appointmentRef, { googleEventId: eventId });
        }

        return { success: true, googleEventId: eventId };

    } catch (error: any) {
        console.error("Error syncing Google Calendar event:", error);
        const detailedError = error.response?.data?.error?.message || error.message || 'Unknown error.';
        return { success: false, error: `Sync failed. Detail: ${detailedError}` };
    }
}

// --- ACTION TO GET GOOGLE CALENDAR EVENTS ---
interface GetCalendarEventsParams {
    timeMin: string;
    timeMax: string;
}

export async function getUserCalendarEvents(params: GetCalendarEventsParams) {
    const { timeMin, timeMax } = params;
    
    // --- INICIO: SOLUCIÓN TEMPORAL DE CREDENCIALES (NO USAR EN PRODUCCIÓN) ---
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1-fI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";
    // --- FIN: SOLUCIÓN TEMPORAL DE CREDENCIALES ---

    if (!serviceAccountEmail || !privateKey) {
        const errorMsg = 'Las credenciales de la cuenta de servicio de Google no están configuradas en el servidor (para leer eventos).';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }

    try {
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: serviceAccountEmail,
                private_key: privateKey.replace(/\\n/g, '\n'),
            },
            scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        });

        const calendar = google.calendar({
            version: 'v3',
            auth: auth,
        });

        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin,
            timeMax,
            maxResults: 2500,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items;
        return { success: true, events: events };

    } catch (error: any) {
        console.error("Error al obtener eventos de Google Calendar:", error);
        const detailedError = error.response?.data?.error?.message || error.message || 'Error desconocido.';
        return { success: false, error: `No se pudieron obtener los eventos del calendario. Detalle: ${detailedError}` };
    }
}

// --- ACTION TO ENSURE A USER HAS THE ADMIN ROLE ---
export async function ensureAdminRole(userId: string) {
    if (!userId) {
        return { success: false, error: 'User ID is required.' };
    }

    const profileRef = doc(db, 'profiles', userId);

    try {
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            // El perfil existe, verificar el rol
            const currentRole = profileSnap.data().role;
            if (currentRole === 'admin') {
                return { success: true, message: `User ${userId} already has the admin role.` };
            } else {
                // El rol no es admin, actualizarlo
                await setDoc(profileRef, { role: 'admin' }, { merge: true });
                return { success: true, message: `Role for user ${userId} updated to admin.` };
            }
        } else {
            // El perfil no existe, crearlo
            await setDoc(profileRef, { role: 'admin' });
            return { success: true, message: `Admin profile created for user ${userId}.` };
        }
    } catch (error: any) {
        console.error("Error ensuring admin role:", error);
        return { success: false, error: `Failed to ensure admin role. Detail: ${error.message}` };
    }
}
