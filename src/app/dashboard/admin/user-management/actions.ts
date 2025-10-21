'use server';

const { google } = require('googleapis');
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
    clinicAddress?: string;
}

// INTERFAZ PARA CORREO DE PRESUPUESTO ACTUALIZADA
interface ProposalEmailData {
    patientEmail?: string;
    patientName?: string;
    totalAmount: number;
    initialPayment: number;
    amountToFinance: number;
    suggestedMonths: number;
    monthlyPayment: number;
    adminFee: number;
    treatmentDescription?: string; // <-- CAMBIO: Añadido
    ccEmail?: string; // <-- CAMBIO: Añadido
}

const capitalizeName = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
};

const appointmentEmailConfig = {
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

// --- ACCIÓN DE SERVIDOR PARA ENVIAR CORREO DE PROPUESTA ACTUALIZADA ---
export async function sendProposalEmail(proposalData: ProposalEmailData) {
    const { patientEmail, patientName, totalAmount, initialPayment, amountToFinance, suggestedMonths, monthlyPayment, adminFee, treatmentDescription, ccEmail } = proposalData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(proposalEmailConfig);
    
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');
    const formatCurrency = (amount: number) => amount.toLocaleString('es-VE', { style: 'currency', currency: 'USD' });

    const mailOptions: nodemailer.SendMailOptions = {
        from: { 
            name: 'Planes CrediSalud', 
            address: 'planes@credisaludve.com'
        },
        to: patientEmail,
        subject: `¡Hola ${capitalizedPatientName}! Felicitaciones, tu presupuesto está listo`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #fdfdfd;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="CrediSalud Logo" style="width: 150px;"/>
                </div>
                <h1 style="color: #2c3e50; text-align: center;">Tu Plan de Bienestar está a un Paso</h1>
                <p style="font-size: 16px;">Hola ${capitalizedPatientName},</p>
                <p style="font-size: 16px;">Hemos preparado tu presupuesto personalizado para que puedas dar el siguiente paso hacia tu bienestar. Aquí están los detalles:</p>
                
                ${treatmentDescription ? `
                <div style="background-color: #ffffff; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #eee;">
                    <h3 style="color: #2c3e50; margin-top:0; border-bottom:1px solid #eee; padding-bottom:10px;">Descripción del Tratamiento</h3>
                    <p style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${treatmentDescription}</p>
                </div>
                ` : ''}

                <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 5px solid #3498db; text-align: left;">
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto Total del Plan: <strong style="float: right; color: #2c3e50;">${formatCurrency(totalAmount)}</strong></p>
                    <p style="margin: 5px 0; font-size: 14px; color: #777;">+ G. Admin (4%): <strong style="float: right; color: #777;">${formatCurrency(adminFee)}</strong> <em style="font-size:12px; display:block; text-align:right;">(A pagar al formalizar)</em></p>
                    <p style="margin: 15px 0; font-size: 16px; color: #555; border-top: 1px solid #ddd; padding-top: 15px;">Pago Inicial Requerido: <strong style="float: right; color: #16a085;">${formatCurrency(initialPayment)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Monto a Financiar: <strong style="float: right; color: #2c3e50;">${formatCurrency(amountToFinance)}</strong></p>
                    <p style="margin: 5px 0; font-size: 16px; color: #555;">Cuota Mensual Sugerida: <strong style="float: right; color: #2c3e50;">${formatCurrency(monthlyPayment)} x ${suggestedMonths} meses</strong></p>
                </div>

                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin-top: 20px; text-align: center;">
                    <h3 style="color: #2c3e50; margin-top:0;">¡Acelera tu Bienestar y Ahorra!</h3>
                    <p style="font-size: 14px; line-height: 1.6;">
                        Realiza un abono a capital o adelanta cuotas y obtén un <strong>5% de descuento</strong> por pronto pago. Además, cada pago adelantado <strong>aumenta tu Credi-Pulso</strong>, ¡desbloqueando más beneficios!
                    </p>
                     <a href="https://www.credisaludve.com/dashboard" style="display: inline-block; background-color: #e67e22; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Ver mi propuesta</a>
                </div>

                <hr style="margin: 25px 0; border: none; border-top: 1px solid #eee;">

                <div style="text-align: center; background-color: #f0f9ff; padding: 20px; border-radius: 8px;">
                    <h2 style="color: #2c3e50; margin-top:0;">Próximos Pasos</h2>
                    <p style="font-size: 16px; line-height: 1.6;">
                        A medida que vayas avanzando en el proceso de formalización, nuestro equipo validará los requisitos necesarios para la aprobación final de tu plan. 
                        ¡Estás cada vez más cerca!
                    </p>
                     <a href="https://www.credisaludve.com/dashboard" style="display: inline-block; background-color: #16a085; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold;">Ir a mi Panel de Cliente</a>
                </div>
            </div>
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
    const { patientEmail, patientName, doctorName, specialty, appointmentDate, consultationType, clinicAddress } = appointmentData;

    if (!patientEmail) {
        return { success: false, error: 'El correo del paciente es requerido.' };
    }

    const transporter = nodemailer.createTransport(appointmentEmailConfig);
    
    const formattedDate = new Date(appointmentDate).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = new Date(appointmentDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Capitalizar el nombre del paciente para el saludo
    const capitalizedPatientName = capitalizeName(patientName || 'paciente');

    const mailOptions = {
        from: { 
            name: 'CrediSalud', 
            address: 'citas@credisaludve.com'
        },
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
                    <p style="margin: 5px 0;"><strong>Tipo:</strong> ${consultationType ? consultationType.charAt(0).toUpperCase() + consultationType.slice(1) : 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Lugar:</strong> ${clinicAddress || 'No especificada'}</p>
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

// Placeholder for the private key
const GOOGLE_PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY || 'ADD_YOUR_PRIVATE_KEY_HERE';

// --- ACTION TO SYNC (CREATE/UPDATE) A GOOGLE CALENDAR EVENT ---
export async function syncGoogleCalendarEvent(appointment: Appointment) {
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = GOOGLE_PRIVATE_KEY;

    if (!serviceAccountEmail || !privateKey || privateKey === "ADD_YOUR_PRIVATE_KEY_HERE") {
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
        description: `Especialidad: ${appointment.specialty}\nID de la Cita en App: ${appointment.id}`,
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

// --- ACTION TO GET GOOGLE CALENDAR EVENTS ---
interface GetCalendarEventsParams {
    timeMin: string;
    timeMax: string;
}

export async function getUserCalendarEvents(params: GetCalendarEventsParams) {
    const { timeMin, timeMax } = params;
    
    const serviceAccountEmail = "clicksalud-calendar-writer@credisalud-agenda.iam.gserviceaccount.com";
    const privateKey = GOOGLE_PRIVATE_KEY;

    if (!serviceAccountEmail || !privateKey || privateKey === "ADD_YOUR_PRIVATE_KEY_HERE") {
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
