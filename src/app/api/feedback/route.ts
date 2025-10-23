import { NextResponse } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { doc, updateDoc, getDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const FEEDBACK_THANK_YOU_URL = process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/feedback/thank-you` : 'http://localhost:3000/feedback/thank-you';

interface FeedbackPayload {
  appointmentId: string;
  patientId: string;
  action: 'attended_yes' | 'attended_no' | 'rate';
  value?: number; 
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return new Response('Token no proporcionado.', { status: 400 });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as FeedbackPayload;
    const { appointmentId, patientId, action, value } = payload;

    const appointmentRef = doc(db, 'appointments', appointmentId);
    const profileRef = doc(db, 'profiles', patientId);

    // Verificar que la cita y el perfil existen antes de hacer cambios
    const appointmentSnap = await getDoc(appointmentRef);
    const profileSnap = await getDoc(profileRef);

    if (!appointmentSnap.exists() || !profileSnap.exists()) {
      // Redirigir a una página de error o a la de gracias con un mensaje de advertencia
      return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=not_found');
    }

    const currentStatus = appointmentSnap.data().status;

    // Solo actuar si la cita está en un estado válido para recibir feedback
    if (currentStatus !== 'programada' && currentStatus !== 'confirmada') {
        console.log(`Feedback ignorado para cita ${appointmentId} con estado ${currentStatus}`);
        return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=already_processed');
    }

    switch (action) {
      case 'attended_yes':
        await updateDoc(appointmentRef, { status: 'pre_completada', feedbackAttended: 'yes' });
        await updateDoc(profileRef, { crediPulse: increment(30) }); 
        break;

      case 'attended_no':
        await updateDoc(appointmentRef, { status: 'inasistencia_confirmada', feedbackAttended: 'no' });
        await updateDoc(profileRef, { crediPulse: increment(-50) });
        break;

      case 'rate':
        if (typeof value === 'number' && value >= 1 && value <= 5) {
          await updateDoc(appointmentRef, { 
            status: 'pre_completada', // Asumimos que si valora, es porque asistió
            feedbackRating: value,
            feedbackAttended: 'yes'
          });
          await updateDoc(profileRef, { crediPulse: increment(40) }); // +30 por asistir, +10 por valorar
        }
        break;

      default:
        // Acción no reconocida, no hacemos nada pero igual redirigimos
        break;
    }

    // Si todo va bien, redirigir a la página de agradecimiento
    return NextResponse.redirect(FEEDBACK_THANK_YOU_URL);

  } catch (error) {
    console.error("Error al procesar el token de feedback:", error);
    // Si el token es inválido o expiró, igual redirigimos para no mostrar una página rota.
    return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=invalid_token');
  }
}
