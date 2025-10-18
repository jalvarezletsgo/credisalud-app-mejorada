'use server';

import { google } from 'googleapis';
import { Timestamp, doc, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // Import db instance

// Define the structure of an appointment from your app
interface Appointment {
  id: string; // ID is now mandatory
  patientName: string;
  doctorName: string;
  specialty: string;
  appointmentDate: Date | Timestamp;
  googleEventId?: string; // Optional: The ID of the Google Calendar event
}

// --- ACTION TO SYNC (CREATE/UPDATE) A GOOGLE CALENDAR EVENT ---
export async function syncGoogleCalendarEvent(appointment: Appointment) {
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (!serviceAccountEmail || !privateKey) {
        // Handle missing credentials
        return { success: false, error: 'Google Service Account credentials are not configured.' };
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
// (The rest of the file remains the same)
interface GetCalendarEventsParams {
    timeMin: string;
    timeMax: string;
}

export async function getUserCalendarEvents(params: GetCalendarEventsParams) {
    // ... (existing implementation)
    const { timeMin, timeMax } = params;
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY;

    if (!serviceAccountEmail) {
        const errorMsg = 'Falta el email de la cuenta de servicio de Google en las variables de entorno del servidor (GOOGLE_SERVICE_ACCOUNT_EMAIL).';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }
    if (!privateKey) {
        const errorMsg = 'Falta la clave privada de la cuenta de servicio de Google en las variables de entorno del servidor (GOOGLE_PRIVATE_KEY).';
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
