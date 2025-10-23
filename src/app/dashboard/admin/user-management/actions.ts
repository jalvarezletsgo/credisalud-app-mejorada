'use server';

import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import * as nodemailer from 'nodemailer';
import * as jwt from 'jsonwebtoken';
import { google } from 'googleapis';

// --- CONFIGURACIÓN DE SECRETOS Y URLS ---
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const BASE_URL = 'https://www.credisaludve.com';


// --- Interfaces ---
interface AppointmentEmailData {
    patientEmail?: string;
    patientName?: string;
    doctorName?: string;
    specialty?: string;
    appointmentDate: Date;
    consultationType?: string;
    clinicAddress?: string;
}

interface FeedbackRequestEmailData {
    patientEmail: string;
    patientName: string;
    doctorName: string;
    appointmentId: string;
    patientId: string;
}

interface ProposalEmailData {
    patientEmail?: string;
    patientName?: string;
    totalAmount: number;
    initialPayment: number;
    amountToFinance: number;
    suggestedMonths: number;
    monthlyPayment: number;
    adminFee: number;
    treatmentDescription?: string;
    ccEmail?: string;
}

interface MarketingCampaignEmailData {
    patientEmail: string;
    patientName: string;
    imageUrl?: string;
}


interface AppointmentSyncData {
  id: string;
  patientName: string;
  doctorName: string;
  specialty: string;
  appointmentDate: Date | Timestamp;
  googleEventId?: string;
}


// --- CREDENCIALES Y TRANSPORTE DE CORREO UNIFICADO ---
const emailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: { user: "citas@credisaludve.com", pass: "Clinica*25" },
};
const mainTransporter = nodemailer.createTransport(emailConfig);


// --- Funciones Auxiliares ---
const capitalizeName = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

// --- ACCIONES DE SERVIDOR ---

export async function sendMarketingCampaignEmail(data: MarketingCampaignEmailData) {
    const { patientEmail, patientName, imageUrl } = data;
    const finalImageUrl = imageUrl || 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/campaign-default.png?alt=media&token=a1b2c3d4-e5f6-7890-1234-abcdef123456'; // URL por defecto

    const mailOptions = {
        from: { name: 'Novedades de CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `¡Hola ${patientName}, tenemos algo para ti!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; text-align: center;">
                <img src="${finalImageUrl}" alt="Campaña de Marketing CrediSalud" style="width: 100%; max-width: 600px; height: auto; border-radius: 8px;" />
                <h1 style="color: #333;">Descubre nuestras nuevas promociones</h1>
                <p>Hola ${patientName}, te invitamos a explorar las últimas ofertas y servicios que hemos preparado pensando en tu bienestar.</p>
                <a href="https://www.credisaludve.com" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
                    Ver Promociones
                </a>
            </div>
        `,
    };

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error(`Error al enviar correo de campaña a ${patientEmail}:`, error);
        return { success: false, error: error.message };
    }
}


export async function sendAppointmentConfirmationEmail(appointmentData: AppointmentEmailData) {
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType, clinicAddress } = appointmentData;
    if (!patientEmail) return { success: false, error: 'El correo del paciente es requerido.' };

    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    const mailOptions = {
        from: { name: 'Confirmación de Cita - CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `✅ ¡Tu Cita con ${doctorName || 'tu especialista'} está Confirmada!`,
        html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 680px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 12px; background-color: #f9f9f9; color: #333;">
                <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #eee; padding-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 160px;"/>
                </div>
                <div style="text-align: center;">
                    <p style="font-size: 16px; margin: 0;">PASO 2 DE 5: TU CITA DE VALORACIÓN</p>
                    <h1 style="font-size: 28px; color: #10b981; margin: 10px 0;">¡Estás a un paso de tu transformación, ${capitalizedPatientName}!</h1>
                </div>
                <div style="background-color: #ffffff; padding: 25px; margin: 30px 0; border-radius: 8px; border: 1px solid #eee;">
                    <h2 style="font-size: 20px; color: #333; margin-top: 0; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Detalles de tu Cita</h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                        <tr><td style="padding: 8px 0; font-weight: bold;">Doctor:</td><td style="padding: 8px 0;">${doctorName || 'N/A'}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Especialidad:</td><td style="padding: 8px 0;">${specialty || 'N/A'}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Fecha:</td><td style="padding: 8px 0;">${formattedDate}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Hora:</td><td style="padding: 8px 0;">${formattedTime}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Ubicación:</td><td style="padding: 8px 0;">${clinicAddress || 'No especificada'}</td></tr>
                    </table>
                </div>
            </div>
        `,
    };

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de confirmación:", error);
        return { success: false, error: error.message };
    }
}

export async function sendFeedbackRequestEmail(data: FeedbackRequestEmailData) {
    const { patientEmail, patientName, doctorName, appointmentId, patientId } = data;

    const tokenYes = jwt.sign({ appointmentId, patientId, action: 'attended_yes' }, JWT_SECRET, { expiresIn: '7d' });
    const tokenNo = jwt.sign({ appointmentId, patientId, action: 'attended_no' }, JWT_SECRET, { expiresIn: '7d' });
    const tokenComment = jwt.sign({ appointmentId }, JWT_SECRET, { expiresIn: '7d' });

    const urlYes = `${BASE_URL}/api/feedback?token=${tokenYes}`;
    const urlNo = `${BASE_URL}/api/feedback?token=${tokenNo}`;
    const urlComment = `${BASE_URL}/feedback/comment?token=${tokenComment}`;

    const mailOptions = {
        from: { name: 'Feedback CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `Cuéntanos sobre tu cita con ${doctorName}`,
        html: `
            <div style="font-family: Arial, sans-serif; text-align: center; max-width: 600px; margin: auto;">
                <h2>¡Tu opinión es muy importante!</h2>
                <p>Hola ${patientName}, para mejorar nuestro servicio, por favor, ayúdanos con una valoración rápida sobre tu reciente cita con ${doctorName}.</p>
                
                <h3>1. ¿Asististe a tu cita? (Paso obligatorio)</h3>
                <a href="${urlYes}" style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px; margin-right: 10px;">Sí, Asistí</a>
                <a href="${urlNo}" style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px;">No Asistí</a>

                <div style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                    <p><strong>Paso 2 (Opcional):</strong> ¿Quieres contarnos más o valorar tu experiencia?</p>
                    <a href="${urlComment}" style="display: inline-block; padding: 12px 25px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                        ¡Añade un Comentario y Gana Credi-Pulsos!
                    </a>
                </div>
            </div>
        `,
    };

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de feedback:", error);
        return { success: false, error: error.message };
    }
}

export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee, treatmentDescription, ccEmail } = proposalData;
    if (!patientEmail) return { success: false, error: 'El correo del paciente es requerido.' };

    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions: nodemailer.SendMailOptions = {
        from: { name: 'Planes CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `¡Hola ${capitalizedPatientName}! Tu presupuesto de CrediSalud está listo`,
        html: `...`, // El HTML largo del correo se omite para brevedad
    };
    
    if (ccEmail) mailOptions.cc = ccEmail;

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de propuesta:", error);
        return { success: false, error: error.message };
    }
}


export async function syncGoogleCalendarEvent(appointment: AppointmentSyncData) {
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = process.env.GOOGLE_PRIVATE_KEY || "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1-fI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";

    if (!serviceAccountEmail || !privateKey) {
        const errorMsg = 'Credenciales de Google no configuradas.';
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
    
    const startDate = appointment.appointmentDate instanceof Timestamp
        ? appointment.appointmentDate.toDate()
        : new Date(appointment.appointmentDate);

    if (isNaN(startDate.getTime())) {
        return { success: false, error: "La fecha de la cita no es válida." };
    }

    const endDate = new Date(startDate.getTime() + 45 * 60000);

    const eventDetails = {
        summary: `Cita: ${appointment.patientName} - Dr. ${appointment.doctorName}`,
        description: `Especialidad: ${appointment.specialty}\nID de Cita: ${appointment.id}`,
        start: { dateTime: startDate.toISOString(), timeZone: 'America/Caracas' },
        end: { dateTime: endDate.toISOString(), timeZone: 'America/Caracas' },
    };

    try {
        let googleEvent;
        if (appointment.googleEventId) {
            googleEvent = await calendar.events.update({
                calendarId: 'primary',
                eventId: appointment.googleEventId,
                requestBody: eventDetails,
            });
        } else {
            googleEvent = await calendar.events.insert({
                calendarId: 'primary',
                requestBody: eventDetails,
            });
        }

        const eventId = googleEvent.data.id;
        if (!eventId) throw new Error("Google Calendar no devolvió un ID de evento.");

        if (!appointment.googleEventId) {
            const appointmentRef = doc(db, 'appointments', appointment.id);
            await updateDoc(appointmentRef, { googleEventId: eventId });
        }

        return { success: true, googleEventId: eventId };

    } catch (error: any) {
        console.error("Error syncing Google Calendar event:", error);
        return { success: false, error: `La sincronización falló: ${error.message}` };
    }
}


export async function ensureAdminRole(userId: string) {
    if (!userId) return { success: false, error: 'User ID is required.' };
    const profileRef = doc(db, 'profiles', userId);

    try {
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
            if (profileSnap.data().role !== 'admin') {
                await setDoc(profileRef, { role: 'admin' }, { merge: true });
                return { success: true, message: `Rol para usuario ${userId} actualizado a admin.` };
            }
            return { success: true, message: `Usuario ${userId} ya tiene el rol de admin.` };
        } else {
            await setDoc(profileRef, { role: 'admin' });
            return { success: true, message: `Perfil de admin creado para usuario ${userId}.` };
        }
    } catch (error: any) {
        console.error("Error asegurando rol de admin:", error);
        return { success: false, error: `Fallo al asegurar el rol de admin. Detalle: ${error.message}` };
    }
}
