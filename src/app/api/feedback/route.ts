import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { doc, updateDoc, Timestamp, getDoc } from 'firebase/firestore';
import * as jwt from 'jsonwebtoken';

// ¡IMPORTANTE! Este secreto debe estar en una variable de entorno en un entorno de producción.
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';

interface FeedbackTokenPayload {
  appointmentId: string;
  patientId: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');
  const attended = searchParams.get('attended');
  const rating = searchParams.get('rating');
  const baseUrl = new URL(request.url).origin;

  if (!token) {
    return NextResponse.redirect(`${baseUrl}/feedback/error?message=Token no proporcionado`);
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as FeedbackTokenPayload;
    const { appointmentId } = payload;
    const appointmentRef = doc(db, 'appointments', appointmentId);

    const updateData: { [key: string]: any } = {
      feedbackReceivedAt: Timestamp.now(),
    };

    if (attended) {
        updateData.attended = attended === 'yes';
        // Lógica de Credi-Pulso
        const appointmentSnap = await getDoc(appointmentRef);
        if (appointmentSnap.exists()) {
            const patientId = appointmentSnap.data().patientUid;
            const profileRef = doc(db, 'profiles', patientId);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
                const currentPulse = profileSnap.data().crediPulse || 0;
                const points = attended === 'yes' ? 30 : -50;
                await updateDoc(profileRef, { crediPulse: currentPulse + points });
            }
        }
    }

    if (rating) {
      const numericRating = parseInt(rating, 10);
      if (numericRating >= 1 && numericRating <= 5) {
        updateData.doctorRating = numericRating;
      }
    }

    await updateDoc(appointmentRef, updateData);

    return NextResponse.redirect(`${baseUrl}/feedback/gracias`);

  } catch (error) {
    console.error("Error al procesar el token de feedback:", error);
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.redirect(`${baseUrl}/feedback/error?message=Enlace inválido o expirado`);
    }
    return NextResponse.redirect(`${baseUrl}/feedback/error?message=Ocurrió un error al procesar tu respuesta`);
  }
}
