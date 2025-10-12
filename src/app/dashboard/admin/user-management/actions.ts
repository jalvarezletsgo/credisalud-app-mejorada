'use server';

import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

// --- ACCIÓN PARA OBTENER EVENTOS DE GOOGLE CALENDAR ---
// Esta función ahora usa autenticación de servidor a servidor (Service Account)
export async function getUserCalendarEvents() {
    
    // 1. Verificación robusta de las credenciales del servidor
    if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL) {
        const errorMsg = 'Falta el email de la cuenta de servicio de Google en las variables de entorno del servidor (GOOGLE_SERVICE_ACCOUNT_EMAIL).';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }
    if (!process.env.GOOGLE_PRIVATE_KEY) {
        const errorMsg = 'Falta la clave privada de la cuenta de servicio de Google en las variables de entorno del servidor (GOOGLE_PRIVATE_KEY).';
        console.error(errorMsg);
        return { success: false, error: errorMsg };
    }

    try {
        // 2. Creación del cliente JWT para la autenticación
        // Este es el método "invitar al calendario". El cliente se autentica como sí mismo.
        const client = new JWT({
            email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'), // Formatear la clave privada
            scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
        });

        // 3. Conectar el cliente de autenticación al servicio de Calendar
        const calendar = google.calendar({ version: 'v3', auth: client });

        // 4. Petición a la API de Google Calendar
        // El 'calendarId' debe ser 'primary' porque la cuenta de servicio ha sido invitada
        // al calendario principal de 'credisaludve@gmail.com' y lo trata como el suyo.
        const response = await calendar.events.list({
            calendarId: 'primary', 
            timeMin: new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString(),
            timeMax: new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString(),
            maxResults: 250,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items;
        return { success: true, events: events };

    } catch (error: any) {
        console.error("Error al obtener eventos de Google Calendar:", error);
        // Devuelve un error más claro para el desarrollador/usuario
        const detailedError = error.response?.data?.error_description || error.response?.data?.error?.message || error.message || 'Error desconocido.';
        return { success: false, error: `No se pudieron obtener los eventos del calendario. Detalle: ${detailedError}` };
    }
}
