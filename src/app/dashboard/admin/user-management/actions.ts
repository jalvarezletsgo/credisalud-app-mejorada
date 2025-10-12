'use server';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // CORRECCIÓN: Importar desde config
import { revalidatePath } from 'next/cache';
import { google } from 'googleapis';

const ROLES = ['admin', 'paciente', 'coach', 'guest'];

// ... (otras acciones como updateUserRole, updateUserProfile, deleteUser)

// --- ACCIÓN PARA OBTENER EVENTOS DE GOOGLE CALENDAR ---
export async function getUserCalendarEvents(userId: string) {
    if (!userId) {
        return { success: false, error: 'ID de usuario no proporcionado.' };
    }

    try {
        const userDocRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
            return { success: false, error: 'Usuario no encontrado.' };
        }

        const userData = userDoc.data();
        const refreshToken = userData.refresh_token;

        if (!refreshToken) {
            return { success: false, error: 'El usuario no ha vinculado su Google Calendar.' };
        }

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
        );

        oauth2Client.setCredentials({ refresh_token: refreshToken });

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin: new Date().toISOString(),
            maxResults: 10,
            singleEvents: true,
            orderBy: 'startTime',
        });

        const events = response.data.items;
        return { success: true, events: events };

    } catch (error) {
        console.error("Error al obtener eventos de Google Calendar:", error);
        // Potencialmente, el refresh_token es inválido. Aquí se podría añadir lógica para desvincular la cuenta.
        return { success: false, error: 'No se pudieron obtener los eventos del calendario. Es posible que el acceso haya sido revocado.' };
    }
}
