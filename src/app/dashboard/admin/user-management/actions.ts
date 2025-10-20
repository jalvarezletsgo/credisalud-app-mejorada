'use server';

import { google } from 'googleapis';
import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // Import db instance
import * as nodemailer from 'nodemailer';
import * as jwt from 'jsonwebtoken';

// ¡IMPORTANTE! Este secreto debe estar en una variable de entorno en un entorno de producción.
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  specialty: string;
  appointmentDate: Date | Timestamp;
  googleEventId?: string;
  clinicAddress?: string;
}

interface AppointmentEmailData {
    patientEmail?: string;
    patientName?: string;
    doctorName?: string;
    specialty?: string;
    appointmentDate: Date;
    consultationType?: string;
    clinicAddress?: string;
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
    patientEmail?: string;
    patientName?: string;
    imageUrl?: string;
}

interface FeedbackRequestEmailData {
    appointmentId: string;
    patientId: string; // Se necesita el ID del paciente para el token
    patientEmail: string;
    patientName: string;
    doctorName: string;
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

const proposalEmailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: {
        user: "planes@credisaludve.com",
        pass: "Clinica*25",
    },
};

const infoEmailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: {
        user: "info@credisaludve.com",
        pass: "Clinica*25",
    },
};

const FROM_ADDRESSES = {
    citas: { name: 'CrediSalud Citas', address: 'citas@credisaludve.com' },
    planes: { name: 'CrediSalud Planes', address: 'planes@credisaludve.com' },
    info: { name: 'CrediSalud', address: 'info@credisaludve.com' },
};

export async function sendFeedbackRequestEmail(data: FeedbackRequestEmailData) {
    const { appointmentId, patientId, patientEmail, patientName, doctorName } = data;
    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(infoEmailConfig);
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    
    const generateToken = (payload: any) => jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
    const feedbackPayload = { appointmentId, patientId };
    
    const attendedYesToken = generateToken({ ...feedbackPayload, action: 'attended_yes' });
    const attendedNoToken = generateToken({ ...feedbackPayload, action: 'attended_no' });

    const ratingTokens = [1, 2, 3, 4, 5].map(rating => 
        generateToken({ ...feedbackPayload, action: 'rate', value: rating })
    );

    const mailOptions = {
        from: FROM_ADDRESSES.info,
        to: patientEmail,
        subject: `Queremos conocer tu opinión sobre tu cita, ${capitalizedPatientName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">¡Tu opinión es muy importante!</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Esperamos que tu cita con el Dr./Dra. ${doctorName} haya sido excelente. Para ayudarnos a mejorar, te pedimos que dediques un momento a valorar tu experiencia.</p>
                
                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px;">
                    <h3 style="margin-top:0; color: #34495e;">1. ¿Asististe a tu cita?</h3>
                    <a href="${BASE_URL}/api/feedback?attended=yes&token=${attendedYesToken}" style="display: inline-block; background-color: #27ae60; color: white; padding: 10px 20px; margin: 5px; text-decoration: none; border-radius: 5px;">Sí, asistí</a>
                    <a href="${BASE_URL}/api/feedback?attended=no&token=${attendedNoToken}" style="display: inline-block; background-color: #c0392b; color: white; padding: 10px 20px; margin: 5px; text-decoration: none; border-radius: 5px;">No asistí</a>
                </div>

                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px;">
                    <h3 style="margin-top:0; color: #34495e;">2. ¿Cómo valorarías la atención del doctor/a?</h3>
                    <div style="font-size: 32px; letter-spacing: 5px;">
                        ${ratingTokens.map((token, i) => `<a href="${BASE_URL}/api/feedback?rating=${i + 1}&token=${token}" style="text-decoration: none;">⭐</a>`).join(' ')}
                    </div>
                </div>

                <p style="font-size: 14px; color: #7f8c8d; margin-top: 30px;">Tu feedback es confidencial y nos ayuda a mantener la alta calidad de nuestra red de especialistas. ¡Gracias por ser parte de CrediSalud!</p>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error(`Error al enviar correo de valoración a ${patientEmail}:`, error);
        return { success: false, error: error.message };
    }
}


export async function sendMarketingCampaignEmail(data: MarketingCampaignEmailData) {
    const { patientEmail, patientName, imageUrl } = data;
    if (!patientEmail) {
        return { success: false, error: 'El correo del destinatario es requerido.' };
    }
    
    const transporter = nodemailer.createTransport(infoEmailConfig);
    const capitalizedPatientName = capitalizeName(patientName || 'miembro de CrediSalud');
    const defaultImage = "https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/marketing%2Fdefault-campaign-banner.png?alt=media&token=c1e1c7f7-e43c-4b68-9c1c-3e28400f8d1c";

    const mailOptions = {
        from: FROM_ADDRESSES.info,
        to: patientEmail,
        subject: `Un Mensaje Importante de CrediSalud para ti, ${capitalizedPatientName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #f9f9f9;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <a href="https://www.credisaludve.com">
                        <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                    </a>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">¡Hola, ${capitalizedPatientName}!</h1>
                
                <a href="https://www.credisaludve.com/dashboard" style="display: block; margin-bottom: 20px;">
                    <img src="${imageUrl || defaultImage}" alt="Campaña CrediSalud" style="width: 100%; border-radius: 8px;"/>
                </a>

                <p style="font-size: 16px; line-height: 1.6;">
                    Este es un espacio para tu mensaje de marketing. Puedes hablar de nuevos servicios, promociones especiales o noticias importantes sobre CrediSalud. 
                    ¡Mantén a tu comunidad informada y conectada!
                </p>

                <div style="text-align: center; margin-top: 30px;">
                    <a href="https://www.credisaludve.com/dashboard" style="background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Visitar Mi Panel</a>
                </div>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error(`Error al enviar correo de campaña a ${patientEmail}:`, error);
        return { success: false, error: error.message };
    }
}


export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee, treatmentDescription, ccEmail } = proposalData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(proposalEmailConfig);
    
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions = {
        from: FROM_ADDRESSES.planes,
        to: patientEmail,
        cc: ccEmail || '',
        subject: `¡Hola ${capitalizedPatientName}! Tu presupuesto de CrediSalud está listo`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fdfdfd;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">Tu Plan de Bienestar está a un Paso</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Hemos preparado tu presupuesto personalizado para que puedas dar el siguiente paso hacia tu bienestar. Aquí están los detalles:</p>
                
                ${treatmentDescription ? `
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <h3 style="color: #2c3e50; margin-top:0; margin-bottom: 10px; border-bottom: 2px solid #eee; padding-bottom: 10px;">Detalles del Tratamiento</h3>
                    <p style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${treatmentDescription}</p>
                </div>
                ` : ''}

                <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 5px solid #3498db; text-align: left;">
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto Total del Plan: <strong style="float: right; color: #2c3e50;">${formatCurrency(totalAmount)}</strong></p>
                    <p style="margin: 5px 0; font-size: 14px; color: #777;">+ G. Admin (4%): <strong style="float: right; color: #777;">${formatCurrency(adminFee)}</strong> <em style="font-size:12px; display:block; text-align:right;">(A pagar al formalizar)</em></p>
                    <p style="margin: 15px 0; font-size: 16px; color: #555; border-top: 1px solid #ddd; padding-top: 15px;">Meta de Inicial para Activar: <strong style="float: right; color: #16a085;">${formatCurrency(initialPayment)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto a Financiar: <strong style="float: right; color: #2c3e50;">${formatCurrency(amountToFinance)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Cuota Mensual Sugerida: <strong style="float: right; color: #2c3e50;">${formatCurrency(monthlyPayment)} x ${suggestedMonths} meses</strong></p>
                </div>

                <div style="text-align: center; margin-top: 30px;">
                     <a href="https://www.credisaludve.com/dashboard/my-plan" style="display: inline-block; background-color: #e67e22; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Hacer una Contra-propuesta</a>
                     <a href="https://www.credisaludve.com/dashboard/my-plan" style="display: inline-block; background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold; margin-left: 10px;">Aprobar mi Plan</a>
                </div>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;">
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de propuesta:", error);
        return { success: false, error: error.message };
    }
}


export async function sendAppointmentConfirmationEmail(appointmentData: AppointmentEmailData) {
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType, clinicAddress } = appointmentData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(emailConfig);
    
    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });

    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    const mailOptions = {
        from: FROM_ADDRESSES.citas,
        to: patientEmail,
        subject: `✅ ¡Tu Cita con ${doctorName || 'tu especialista'} está Confirmada!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fdfdfd;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">¡Cita Agendada con Éxito!</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Gracias por unirte a la comunidad CrediSalud. Hemos confirmado tu cita. Aquí están los detalles:</p>
                <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; border-left: 5px solid #10b981;">
                    <p style="margin: 5px 0;"><strong>Doctor:</strong> ${doctorName || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Especialidad:</strong> ${specialty || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Fecha:</strong> ${formattedDate}</p>
                    <p style="margin: 5px 0;"><strong>Hora:</strong> ${formattedTime}</p>
                    ${clinicAddress ? `<p style="margin: 5px 0;"><strong>Ubicación:</strong> ${clinicAddress}</p>` : ''}
                    <p style="margin: 5px 0;"><strong>Tipo:</strong> ${consultationType ? consultationType.charAt(0).toUpperCase() + consultationType.slice(1) : 'N/A'}</p>
                </div>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;">

                <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
                    <h2 style="color: #3498db; margin-top:0;">¡Felicidades! Has activado tu CrediPulso ❤️</h2>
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

    try {
        await transporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de confirmación:", error);
        return { success: false, error: error.message };
    }
}


export async function syncGoogleCalendarEvent(appointment: Appointment) {
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = "-----BEGIN PRIVATE KEY-----\\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCkqPwDyozIqzaH\\nsAngkMsT2V2U39YvkoTq4Vxj/9PHuWINmoyuA31oC/F7QxdY4fyvKvoRYSDEMStZ\\nNia+ewh4PtTT+xVMvFZIUe9Ky2W9MxVyyZ9PiaSBp/PmBMcbdFZGH3ltsJE0hujg\\n6Rz2yfmbknAhSHQRmtkUf3C8pq5yEVIbORC/6j+zAWYQwNK6vUG0ULtR64v2xUD5\\nonmHiqtOXkhnB85QCavNob437cOGVfcLRtPrxnL7vteLwauZJj4hPzcTg6hmDLtP\\nzGp+1Mo6fml4FDMK79hFTghJzq9gBBeXetTKwu6LycQnvUL1dopWZ3yVcv1w4KI7\\n6sqGmAGxAgMBAAECggEABP38U4VZYLdbpjAcsYy0QnocaahCZTN2EQyzdVLvFdrh\\njZfoIFm53Gzhxa7cWykRVRJ6jcq2AIq81aXkFXHzmRkvEMz3yal7XHKS/J+Xal29\\nTotNN58swBNSbECsdHEx0SsQvnYMJfV546E/q/4GQbymJoUswzCgmJvvRCHxz6KZ\\nN0A7u32KLNq6nlN0Ywg1z6KEQKmkERrLR0TnD13QjH21Hep6rSTZnPZYaT7xKX99\\nIPA0J3O1BlpbXb74Uy+GzKBTD0hfxvvibekgk8soAEZ9H1qAgaeVa9Xmmk9jlAlW\\nxUA/XPN1hF1hYo+tFEHbvSgSCWyD/IsnB1qOp0j+YQKBgQDVRn/h4vQvt4VeVrF6\\n2XTMMGt8gUB3juckOU3/ux+p1nQ5aScfT+zKPshcZvCUbb/ARBqFg6G65NnMvjWo\\nFXM/TKGLB7xaP8WuvvlDZmaajyK5H1866S1fJHk7ECY/4QUkSHzYr+IJ7ctBuzp7\\nom3SPcOwv2oGkXFqIhaYJQCoEQKBgQDFpVMFnwJ9iyGFxFd7sxzyajCNN1pCK1Be\\nmOWzwCVYekG8xmIHUD+zGDUkQCZaRhKR6RqowMGFrjXKHolvkXjfrfSfyMHcrr+G\\n7VeBtqI/n1AS9nkwUZzXd3vmot274nCjPPO2CbeYbAyRv1cLAcZ8rqsI5k10hJEz\\nJ+K9JdBfoQKBgGnZOXLUfriH7qspf6Am+K62gUIjq+kqhVEXF70KE+boxnoP1BjY\\nQ/8ENdCWTmR8K6SyqC8Ha2ckWWwiIuMu8inCUJJ93l80M1pM8c0fr2CaFXOnPE4y\\nmBAWPAyyMSmW9kRRrZSlhhvDZxNSZu4haTvk55B7D5X+7TjtfiU4iCDhAoGBAJWi\\nae2aihckS7frg1QqseKyFJoFazcndcx4s4dYFK4cuUJDa5of3mooDKuqSZ8U6CBB\\nvCZA8QLVdvHUFrc6CqpGGCsUofkC8AwmCpcw/ztt0QDaS7wSPc0/L7XYXklN0Xs0\\nvUp3puEmBIofs7WonW5uCx1Mxx1M9GUncFlFlLGhAoGBAKX9YkSeVp80oEp4C3GL\\nnzckC/Yfv0zgrfKVbBk9IsKKMoGzyZjvVqD+PA9jqw0xeo1IU9RnwaxF7hPz7NT8\\neWWWEHLxlWdBKDHKstv6cX13clyCY6W/0JgD1hUqDy6jjNjAZ+8EusD/vWc2NvjK\\n1-fI+TmeT1fGXD3PQgKvCl1z\\n-----END PRIVATE KEY-----\\n";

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

    const startDate = appointment.appointmentDate instanceof Timestamp
        ? appointment.appointmentDate.toDate()
        : new Date(appointment.appointmentDate);

    if (isNaN(startDate.getTime())) {
        const errorMsg = "La fecha de la cita proporcionada no es válida.";
        console.error(errorMsg, "Valor recibido:", appointment.appointmentDate);
        return { success: false, error: errorMsg };
    }

    const endDate = new Date(startDate.getTime() + 45 * 60000);

    const eventDetails = {
        summary: `Cita: ${appointment.patientName} - Dr. ${appointment.doctorName}`,
        description: `Especialidad: ${appointment.specialty}\\nID de la Cita en App: ${appointment.id}`,
        location: appointment.clinicAddress || 'Consultorio CrediSalud (ver detalles en la app)',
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
        if (!eventId) {
            throw new Error("No event ID returned from Google Calendar API.");
        }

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

export async function ensureAdminRole(userId: string) {
    if (!userId) {
        return { success: false, error: 'User ID is required.' };
    }

    const profileRef = doc(db, 'profiles', userId);

    try {
        const profileSnap = await getDoc(profileRef);

        if (profileSnap.exists()) {
            const currentRole = profileSnap.data().role;
            if (currentRole === 'admin') {
                return { success: true, message: `User ${userId} already has the admin role.` };
            } else {
                await setDoc(profileRef, { role: 'admin' }, { merge: true });
                return { success: true, message: `Role for user ${userId} updated to admin.` };
            }
        } else {
            await setDoc(profileRef, { role: 'admin' });
            return { success: true, message: `Admin profile created for user ${userId}.` };
        }
    } catch (error: any) {
        console.error("Error ensuring admin role:", error);
        return { success: false, error: `Failed to ensure admin role. Detail: ${error.message}` };
    }
}
