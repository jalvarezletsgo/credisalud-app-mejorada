
'use server';

import { google } from 'googleapis';

interface GetCalendarEventsParams {
    timeMin: string;
    timeMax: string;
}

// --- ACCIÓN PARA OBTENER EVENTOS DE GOOGLE CALENDAR ---
// Esta función ahora usa autenticación de servidor a servidor (Service Account)
export async function getUserCalendarEvents(params: GetCalendarEventsParams) {
    const { timeMin, timeMax } = params;

    // 1. Verificación robusta de las credenciales del servidor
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
        // 2. Creación del cliente de autenticación (CORRECCIÓN FINAL)
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: serviceAccountEmail,
                private_key: privateKey.replace(/\\n/g, '\n'), // Formatear la clave privada
            },
            scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        });

        const calendar = google.calendar({
            version: 'v3',
            auth: auth,
        });

        // 3. Petición a la API de Google Calendar usando el rango de fechas dinámico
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

    