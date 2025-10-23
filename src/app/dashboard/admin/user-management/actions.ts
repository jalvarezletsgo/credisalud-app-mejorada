'use server';

import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import * as nodemailer from 'nodemailer';
import * as jwt from 'jsonwebtoken';

// --- CONFIGURACIÓN DE SECRETOS Y URLS (Usar variables de entorno en producción) ---
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
// CORRECCIÓN: Usar directamente la URL de producción para evitar problemas con variables de entorno.
const BASE_URL = 'https://www.credisaludve.com';


// Interfaces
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

// --- CREDENCIALES UNIFICADAS ---
const emailConfig = {
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: { 
        user: "citas@credisaludve.com", 
        pass: "Clinica*25" 
    },
};

const mainTransporter = nodemailer.createTransport(emailConfig);


const capitalizeName = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

export async function sendAppointmentConfirmationEmail(appointmentData: AppointmentEmailData) {
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType, clinicAddress } = appointmentData;
    if (!patientEmail) return { success: false, error: 'El correo del paciente es requerido.' };

    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    const mailOptions = {
        from: { name: 'CrediSalud', address: 'citas@credisaludve.com' },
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
                    <p style="font-size: 16px; line-height: 1.6;">Has tomado la decisión más importante: invertir en ti. Esta cita de valoración es la llave que abre la puerta a tu nueva mejor versión. Estamos emocionados de acompañarte.</p>
                </div>

                <div style="background-color: #ffffff; padding: 25px; margin: 30px 0; border-radius: 8px; border: 1px solid #eee;">
                    <h2 style="font-size: 20px; color: #333; margin-top: 0; border-bottom: 2px solid #10b981; padding-bottom: 10px;">Detalles de tu Cita</h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                        <tr><td style="padding: 8px 0; font-weight: bold;">Doctor:</td><td style="padding: 8px 0;">${doctorName || 'N/A'}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Especialidad:</td><td style="padding: 8px 0;">${specialty || 'N/A'}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Fecha:</td><td style="padding: 8px 0;">${formattedDate}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Hora:</td><td style="padding: 8px 0;">${formattedTime}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Ubicación:</td><td style="padding: 8px 0;">${clinicAddress || 'No especificada'}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Tipo:</td><td style="padding: 8px 0;">${consultationType ? consultationType.charAt(0).toUpperCase() + consultationType.slice(1) : 'N/A'}</td></tr>
                    </table>
                     <a href="#" style="display: block; background-color: #f0f0f0; color: #333; padding: 12px; text-decoration: none; border-radius: 5px; margin-top: 20px; text-align: center; font-weight: bold;">Añadir a mi Google Calendar</a>
                     <p style="font-size: 12px; text-align: center; color: #777; margin-top: 10px;">Recibirás recordatorios 24h y 5h antes de tu cita.</p>
                </div>

                <div style="background: linear-gradient(135deg, #e0f2f1, #b2dfdb); padding: 20px; border-radius: 8px; text-align: center; border: 1px solid #00796b;">
                    <h3 style="color: #004d40; margin-top: 0; font-size: 20px;">Tu CrediPulso se ha fortalecido ❤️</h3>
                    <p style="color: #004d40;">Has ganado <strong>+10 puntos</strong> por agendar. ¡Y esto es solo el comienzo!</p>
                    <p style="color: #00695c; font-size: 14px; margin-top: 10px;">Asistir puntualmente a tu cita te dará <strong>+30 puntos</strong>, mientras que no asistir restará <strong>-50 puntos</strong>. Un pulso fuerte desbloquea mejores condiciones y acceso a <strong>Vital-Express</strong>, ¡nuestro micro-crédito para emergencias!</p>
                </div>
                
                <div style="margin-top: 30px; text-align: center;">
                    <h3 style="font-size: 18px;">¿Qué sigue? El Paso 3...</h3>
                    <p style="font-size: 16px; line-height: 1.6;">Después de tu consulta, recibirás el presupuesto de tu plan. Estamos ansiosos por ayudarte a armar tu plan financiero y que comiences tu tratamiento.</p>
                </div>

                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                    <h3 style="font-size: 18px;">Recursos a tu Disposición</h3>
                     <p style="font-size: 14px; line-height: 1.6; color: #555;">¿Tienes dudas sobre tus síntomas? Prueba nuestro <strong>Médico Virtual IA</strong> (próximamente). ¿Necesitas ayuda ahora?</p>
                     <a href="https://wa.me/584125345610" target="_blank" style="display: inline-block; background-color: #25D366; color: white; padding: 10px 20px; text-decoration: none; border-radius: 25px; font-weight: bold; margin-top: 10px;">Contactar Asistencia 24/7 por WhatsApp</a>
                </div>

                <div style="margin-top: 30px; padding: 15px; background-color: #10b981; color: white; text-align: center; border-radius: 8px;">
                    <h2 style="margin: 0; font-size: 24px;">¡TE ESPERAMOS!</h2>
                </div>
                 <div style="text-align: center; margin-top: 30px; font-size: 12px; color: #999;">
                    <p>Copyright © 2025 CrediSalud. Todos los derechos reservados.</p>
                    <p><a href="#" style="color: #555;">Instagram</a> • <a href="#" style="color: #555;">Facebook</a> • <a href="#" style="color: #555;">TikTok</a></p>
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
    const tokenRate5 = jwt.sign({ appointmentId, patientId, action: 'rate', value: 5 }, JWT_SECRET, { expiresIn: '7d' });
    const tokenRate4 = jwt.sign({ appointmentId, patientId, action: 'rate', value: 4 }, JWT_SECRET, { expiresIn: '7d' });
    const tokenRate3 = jwt.sign({ appointmentId, patientId, action: 'rate', value: 3 }, JWT_SECRET, { expiresIn: '7d' });
    const tokenRate2 = jwt.sign({ appointmentId, patientId, action: 'rate', value: 2 }, JWT_SECRET, { expiresIn: '7d' });
    const tokenRate1 = jwt.sign({ appointmentId, patientId, action: 'rate', value: 1 }, JWT_SECRET, { expiresIn: '7d' });
    const tokenComment = jwt.sign({ appointmentId }, JWT_SECRET, { expiresIn: '7d' });

    const urlYes = `${BASE_URL}/api/feedback?token=${tokenYes}`;
    const urlNo = `${BASE_URL}/api/feedback?token=${tokenNo}`;
    const urlRate5 = `${BASE_URL}/api/feedback?token=${tokenRate5}`;
    const urlRate4 = `${BASE_URL}/api/feedback?token=${tokenRate4}`;
    const urlRate3 = `${BASE_URL}/api/feedback?token=${tokenRate3}`;
    const urlRate2 = `${BASE_URL}/api/feedback?token=${tokenRate2}`;
    const urlRate1 = `${BASE_URL}/api/feedback?token=${tokenRate1}`;
    const urlComment = `${BASE_URL}/feedback/comment?token=${tokenComment}`;


    const mailOptions = {
        from: { name: 'Feedback CrediSalud', address: 'citas@credisaludve.com' },
        to: patientEmail,
        subject: `Cuéntanos sobre tu cita con ${doctorName}`,
        html: `
            <div style="font-family: Arial, sans-serif; text-align: center; max-width: 600px; margin: auto;">
                <h2>¡Tu opinión es muy importante!</h2>
                <p>Hola ${patientName}, para mejorar nuestro servicio, por favor, ayúdanos con una valoración rápida sobre tu reciente cita con ${doctorName}.</p>
                
                <h3>1. ¿Asististe a tu cita?</h3>
                <a href="${urlYes}" style="padding: 10px 20px; background-color: #28a745; color: white; text-decoration: none; border-radius: 5px; margin-right: 10px;">Sí, Asistí</a>
                <a href="${urlNo}" style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px;">No Asistí</a>

                <h3 style="margin-top: 30px;">2. ¿Cómo calificarías tu experiencia?</h3>
                <div style="font-size: 32px; letter-spacing: 15px;">
                    <a href="${urlRate5}" style="text-decoration: none;">⭐</a>
                    <a href="${urlRate4}" style="text-decoration: none;">⭐</a>
                    <a href="${urlRate3}" style="text-decoration: none;">⭐</a>
                    <a href="${urlRate2}" style="text-decoration: none;">⭐</a>
                    <a href="${urlRate1}" style="text-decoration: none;">⭐</a>
                </div>

                <div style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                     <p>¿Quieres contarnos más?</p>
                    <a href="${urlComment}" style="display: inline-block; padding: 12px 25px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">
                        Añadir un Comentario y Ganar Puntos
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
        html: `
             <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h1 style="color: #2c3e50; text-align: center;">Tu Plan de Bienestar</h1>
                <p>Hola ${capitalizedPatientName},</p>
                <p>Aquí está el detalle de tu presupuesto:</p>
                ${treatmentDescription ? `<div style="padding: 10px; border-left: 3px solid #eee; margin-bottom: 15px;"><p><strong>Tratamiento:</strong> ${treatmentDescription}</p></div>` : ''}
                <ul>
                    <li><strong>Monto Total del Plan:</strong> ${formatCurrency(totalAmount)}</li>
                    <li><strong>Pago Inicial Requerido:</strong> ${formatCurrency(initialPayment)}</li>
                    <li><strong>Monto a Financiar:</strong> ${formatCurrency(amountToFinance)}</li>
                    <li><strong>Cuota Mensual Sugerida:</strong> ${formatCurrency(monthlyPayment)} x ${suggestedMonths} meses</li>
                    <li><strong>Gastos Administrativos (4%):</strong> ${formatCurrency(adminFee)}</li>
                </ul>
                <div style="text-align: center; margin-top: 20px;">
                     <a href="${BASE_URL}/dashboard/my-plan" style="background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px;">Ver y Gestionar mi Propuesta</a>
                </div>
            </div>
        `,
    };
    
    if (ccEmail) {
        mailOptions.cc = ccEmail;
    }

    try {
        await mainTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de propuesta:", error);
        return { success: false, error: error.message };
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
