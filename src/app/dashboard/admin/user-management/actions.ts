'use server';

import { google } from 'googleapis';

// --- ACCIÓN PARA OBTENER EVENTOS DE GOOGLE CALENDAR ---
// Esta función ahora usa autenticación de servidor a servidor (Service Account)
export async function getUserCalendarEvents() {
    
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
        // Se crea el cliente de autenticación directamente para la API de Calendar
        const calendar = google.calendar({
            version: 'v3',
            auth: new google.auth.GoogleAuth({
                credentials: {
                    client_email: serviceAccountEmail,
                    private_key: privateKey.replace(/\\n/g, '\n'), // Formatear la clave privada
                },
                scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
            }),
        });
        
        const now = new Date();
        const timeMin = new Date(now.getFullYear() - 5, now.getMonth(), 1).toISOString(); // 5 años en el pasado
        const timeMax = new Date(now.getFullYear() + 5, now.getMonth() + 1, 0).toISOString(); // 5 años en el futuro


        // 3. Petición a la API de Google Calendar
        // El 'calendarId' es 'primary' porque la cuenta de servicio fue invitada al calendario.
        const response = await calendar.events.list({
            calendarId: 'primary', 
            timeMin: timeMin,
            timeMax: timeMax,
            maxResults: 2500,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items;
        return { success: true, events: events };

    } catch (error: any) {
        console.error("Error al obtener eventos de Google Calendar:", error);
        // Devuelve un error más claro para el desarrollador/usuario
        const detailedError = error.response?.data?.error?.message || error.message || 'Error desconocido.';
        return { success: false, error: `No se pudieron obtener los eventos del calendario. Detalle: ${detailedError}` };
    }
}
