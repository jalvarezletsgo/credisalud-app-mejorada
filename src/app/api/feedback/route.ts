import { NextResponse } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { doc, updateDoc, getDoc, increment } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const FEEDBACK_THANK_YOU_URL = process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/feedback/thank-you` : 'https://www.credisaludve.com/feedback/thank-you';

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
    return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=invalid_token');
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as FeedbackPayload;
    const { appointmentId, patientId, action, value } = payload;

    const appointmentRef = doc(db, 'appointments', appointmentId);
    const profileRef = doc(db, 'profiles', patientId);

    const appointmentSnap = await getDoc(appointmentRef);
    const profileSnap = await getDoc(profileRef);

    if (!appointmentSnap.exists() || !profileSnap.exists()) {
      return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=not_found');
    }

    const currentStatus = appointmentSnap.data().status;

    // Solo procesar si la cita está en un estado válido (no completada, no cancelada, etc.)
    if (['completada', 'cancelada', 'inasistencia_confirmada'].includes(currentStatus)) {
        console.log(`Feedback ignorado para cita ${appointmentId} con estado ${currentStatus}`);
        return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=already_processed');
    }

    switch (action) {
      case 'attended_yes':
        // El paciente confirma asistencia, marcamos para verificación y sumamos puntos.
        await updateDoc(appointmentRef, { status: 'pre_completada', feedbackAttended: 'yes' });
        await updateDoc(profileRef, { crediPulse: increment(30) }); 
        break;

      case 'attended_no':
        // El paciente confirma inasistencia. Penalizamos y marcamos.
        await updateDoc(appointmentRef, { status: 'inasistencia_confirmada', feedbackAttended: 'no' });
        await updateDoc(profileRef, { crediPulse: increment(-50) });
        break;

      case 'rate':
        if (typeof value === 'number' && value >= 1 && value <= 5) {
          // Si el paciente valora, asumimos que asistió.
          // Si ya había confirmado asistencia, solo se suman puntos por valorar.
          // Si no había confirmado, se suman puntos por asistir + valorar.
          const alreadyConfirmed = appointmentSnap.data().feedbackAttended === 'yes';
          const pointsToAdd = alreadyConfirmed ? 10 : 40; // 30 por asistir + 10 por valorar

          await updateDoc(appointmentRef, { 
            status: 'pre_completada',
            feedbackRating: value,
            feedbackAttended: 'yes' // Aseguramos que se marque como asistida
          });
          await updateDoc(profileRef, { crediPulse: increment(pointsToAdd) });
        }
        break;

      default:
        // No hacer nada si la acción no es reconocida
        break;
    }

    return NextResponse.redirect(FEEDBACK_THANK_YOU_URL);

  } catch (error) {
    console.error("Error al procesar el token de feedback:", error);
    return NextResponse.redirect(FEEDBACK_THANK_YOU_URL + '?error=invalid_token');
  }
}
