'use server';

import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import * as nodemailer from 'nodemailer';
import * as jwt from 'jsonwebtoken';
import { google } from 'googleapis';
import type { UserProfile } from '@/types';


// --- CONFIGURACIÓN DE SECRETOS Y URLS ---
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.credisaludve.com';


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

// --- NUEVA INTERFAZ PARA CORREO DE PAGO VERIFICADO ---
interface PaymentVerifiedEmailData {
    patientEmail: string;
    patientName: string;
    amountPaid: number;
    userProfile: UserProfile;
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

const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

// --- ACCIONES DE SERVIDOR ---

export async function sendPaymentVerifiedEmail(data: PaymentVerifiedEmailData) {
    const { patientEmail, patientName, amountPaid, userProfile } = data;

    const mailOptions = {
        from: { name: 'Confirmación de Aporte - CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `🎉 ¡Felicitaciones ${patientName}! Tu aporte ha sido confirmado`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 12px; overflow: hidden;">
                <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
                    <h1 style="margin: 0; font-size: 28px;">¡Ya diste el primer paso!</h1>
                </div>
                <div style="padding: 25px;">
                    <p style="font-size: 16px;">Hola ${patientName},</p>
                    <p style="font-size: 16px; line-height: 1.6;">Queremos confirmarte que hemos recibido y verificado tu aporte de <strong>${formatCurrency(amountPaid)}</strong>. ¡No hay vuelta atrás, estás cada vez más cerca de tu nueva mejor versión!</p>
                    
                    <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 25px 0;">
                        <h3 style="margin-top: 0; color: #3b82f6;">Tu Credi-Pulso ha aumentado</h3>
                        <p style="margin: 0;">Tu compromiso te ha hecho ganar <strong>+20 puntos</strong>. Tu nuevo Credi-Pulso es de <strong>${userProfile.crediPulse + 20} pts</strong>.</p>
                    </div>

                    <h3 style="font-size: 18px; color: #333;">Desbloquea más Beneficios:</h3>
                    <ul style="list-style-type: '✅'; padding-left: 20px; line-height: 1.8;">
                        <li><strong>5% de Descuento:</strong> Adelanta cuotas y recibe un 5% de descuento que se abonará a tu billetera virtual.</li>
                        <li><strong>Vital-Express:</strong> Recuerda que tienes acceso a tu línea de crédito para emergencias económicas.</li>
                        <li><strong>Refiere y Gana:</strong> ¿Sabías que puedes ganar comisiones? Comparte tu código de referido y genera ingresos mientras ayudas a otros.</li>
                    </ul>

                    <div style="text-align: center; margin-top: 30px;">
                        <a href="${BASE_URL}/dashboard/my-plan" style="display: inline-block; background-color: #10b981; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Ver el Progreso de mi Plan</a>
                    </div>
                </div>
            </div>
        `,
    };

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error(`Error al enviar correo de pago verificado a ${patientEmail}:`, error);
        return { success: false, error: error.message };
    }
}

export async function sendMarketingCampaignEmail(data: MarketingCampaignEmailData) {
    const { patientEmail, patientName, imageUrl } = data;
    const finalImageUrl = imageUrl || 'https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/campaign-default.png?alt=media&token=a1b2c3d4-e5f6-7890-1234-abcdef123456'; // URL por defecto

    const mailOptions = {
        from: { name: 'Novedades de CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `¡Hola ${patientName}, tenemos algo para ti!`,
        html: `...`, // Omitido por brevedad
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
        html: `...`, // Omitido por brevedad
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
        html: `...`, // Omitido por brevedad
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

    const mailOptions: nodemailer.SendMailOptions = {
        from: { name: 'Planes CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `¡Hola ${capitalizedPatientName}! Tu presupuesto de CrediSalud está listo`,
        html: `...`, // Omitido por brevedad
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
    