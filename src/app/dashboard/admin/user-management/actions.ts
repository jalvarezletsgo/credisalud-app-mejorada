
'use server';

import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import * as nodemailer from 'nodemailer';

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

// Configuración de transporte de correo
const emailConfig = (user: string, pass: string) => ({
    host: "mail.astrumweb.net",
    port: 465,
    secure: true,
    auth: { user, pass },
});

const appointmentTransporter = nodemailer.createTransport(emailConfig("citas@credisaludve.com", "Clinica*25"));
const proposalTransporter = nodemailer.createTransport(emailConfig("planes@credisaludve.com", "Clinica*25"));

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
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
                <h1 style="color: #2c3e50;">¡Cita Agendada con Éxito!</h1>
                <p>Hola ${capitalizedPatientName},</p>
                <p>Hemos confirmado tu cita. Aquí están los detalles:</p>
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
                    <p><strong>Doctor:</strong> ${doctorName || 'N/A'}</p>
                    <p><strong>Especialidad:</strong> ${specialty || 'N/A'}</p>
                    <p><strong>Fecha:</strong> ${formattedDate} a las ${formattedTime}</p>
                    <p><strong>Lugar:</strong> ${clinicAddress || 'No especificada'}</p>
                </div>
            </div>
        `,
    };

    try {
        await appointmentTransporter.sendMail(mailOptions);
        return { success: true };
    } catch (error: any) {
        console.error("Error al enviar el correo de confirmación:", error);
        return { success: false, error: error.message };
    }
}

export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee, treatmentDescription, ccEmail } = proposalData;

    if (!patientEmail) return { success: false, error: 'El correo del paciente es requerido.' };

    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions: nodemailer.SendMailOptions = {
        from: { name: 'Planes CrediSalud', address: 'planes@credisaludve.com' },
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
                     <a href="https://www.credisaludve.com/dashboard/my-plan" style="background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px;">Ver y Gestionar mi Propuesta</a>
                </div>
            </div>
        `,
    };
    
    if (ccEmail) {
        mailOptions.cc = ccEmail;
    }

    try {
        await proposalTransporter.sendMail(mailOptions);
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
