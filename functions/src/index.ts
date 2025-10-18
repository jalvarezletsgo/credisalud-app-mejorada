
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as sgMail from "@sendgrid/mail";

// Inicializa la conexión con la base de datos de Firebase
admin.initializeApp();

// --- CONFIGURACIÓN IMPORTANTE ---
// Pega aquí tu clave API de SendGrid.
// ¡RECOMENDADO! Guarda esta clave en las variables de entorno de Firebase con el siguiente comando:
// firebase functions:config:set sendgrid.key="TU_API_KEY_AQUI"
const SENDGRID_API_KEY = functions.config().sendgrid.key;

if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
} else {
  console.warn('La API Key de SendGrid no está configurada. Los correos no se enviarán.');
}

/**
 *  Esta es la Cloud Function que se activa cuando se crea una nueva cita.
 *  Escucha cualquier nuevo documento en la colección /appointments/{appointmentId}
 */
export const sendAppointmentConfirmationEmail = functions.firestore
  .document('appointments/{appointmentId}')
  .onCreate(async (snap, context) => {

    // 1. Obtiene los datos de la cita recién creada.
    const appointmentData = snap.data();
    if (!appointmentData) {
      console.error('No se encontraron datos en la cita creada.');
      return;
    }

    const patientEmail = appointmentData.patientEmail;
    if (!patientEmail) {
        console.error('La cita no tiene un correo de paciente. No se puede enviar la confirmación.');
        return;
    }

    // 2. Formatea los datos para que sean fáciles de leer en el correo.
    const appointmentDate = (appointmentData.appointmentDate as admin.firestore.Timestamp).toDate();
    const formattedDate = appointmentDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedTime = appointmentDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true });

    // 3. ¡La Magia! Construye el correo con la gamificación del CrediPulso.
    const msg = {
      to: patientEmail,
      from: { 
          name: 'CrediPulso', 
          email: 'confirmaciones@credipulso.com' // DEBES verificar este email en SendGrid
        },
      subject: `✅ Tu Cita con ${appointmentData.doctorName} está Confirmada`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 20px;">
                <img src="https://firebasestorage.googleapis.com/v0/b/credipulso-b5863.appspot.com/o/logo.png?alt=media&token=e2384a51-93b5-419b-8531-e40854c6c518" alt="CrediPulso Logo" style="width: 150px;"/>
            </div>
            <h1 style="color: #2c3e50; text-align: center;">¡Cita Confirmada!</h1>
            <p style="font-size: 16px;">Hola ${appointmentData.patientName},</p>
            <p style="font-size: 16px;">Tu cita ha sido agendada con éxito. Aquí están los detalles:</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
                <p><strong>Doctor:</strong> ${appointmentData.doctorName}</p>
                <p><strong>Especialidad:</strong> ${appointmentData.specialty}</p>
                <p><strong>Fecha:</strong> ${formattedDate}</p>
                <p><strong>Hora:</strong> ${formattedTime}</p>
                <p><strong>Tipo:</strong> ${appointmentData.consultationType}</p>
            </div>

            <hr style="margin: 25px 0;">

            <div style="text-align: center;">
                <h2 style="color: #3498db;">Cuida tu CrediPulso ❤️</h2>
                <p style="font-size: 16px;">Tu CrediPulso inicial es de <strong>100 latidos</strong>. ¡Está en su máximo potencial!</p>
                <p style="color: #7f8c8d; font-size: 14px;">
                    Asistir a tus citas mantiene tu ritmo cardíaco fuerte. 
                    No asistir o cancelar a última hora podría bajar tu pulso, afectando tu acceso a futuros créditos y beneficios.
                </p>
                <a href="#" style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; margin-top: 15px; font-weight: bold;">Ver mi CrediPulso</a>
            </div>
        </div>
      `,
    };

    // 4. Envía el correo usando SendGrid.
    try {
        if (!SENDGRID_API_KEY) {
            console.error('Error: La API Key de SendGrid no está configurada. El correo no puede ser enviado.');
            return;
        }
        await sgMail.send(msg);
        console.log(`Correo de confirmación enviado exitosamente a ${patientEmail}`);
    } catch (error: any) {
        console.error('Error al enviar el correo de confirmación:', error);
        if (error.response) {
            console.error(error.response.body);
        }
    }
});
