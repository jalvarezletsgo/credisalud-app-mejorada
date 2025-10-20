'use server';

import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/config';
import { doc, updateDoc, Timestamp, getDoc } from 'firebase/firestore';
import * as jwt from 'jsonwebtoken';

// ¡IMPORTANTE! Este secreto debe estar en una variable de entorno en un entorno de producción.
const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';


interface FeedbackTokenPayload {
  appointmentId: string;
  patientId: string;
  action: 'attended_yes' | 'attended_no' | 'rate';
  value?: number;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(`${BASE_URL}/feedback/error?message=Token no proporcionado`);
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as FeedbackTokenPayload;
    const { appointmentId, patientId, action, value } = payload;
    const appointmentRef = doc(db, 'appointments', appointmentId);
    
    // Verificación de seguridad: El paciente en el token debe coincidir con el de la cita
    const appointmentSnap = await getDoc(appointmentRef);
    if (!appointmentSnap.exists() || appointmentSnap.data().patientUid !== patientId) {
        throw new jwt.JsonWebTokenError("Token inválido o no autorizado para esta cita.");
    }
    
    const updateData: { [key: string]: any } = {
      feedbackReceivedAt: Timestamp.now(),
    };
    
    let points = 0;

    if (action === 'attended_yes') {
      updateData.attended = true;
      points = 30; // Puntos por confirmar asistencia
    } else if (action === 'attended_no') {
      updateData.attended = false;
      points = -50; // Puntos por inasistencia
    } else if (action === 'rate' && value) {
      updateData.doctorRating = value;
      points = 20; // Puntos por valorar
    }

    await updateDoc(appointmentRef, updateData);

    // Actualizar Credi-Pulso
    if (points !== 0) {
        const profileRef = doc(db, 'profiles', patientId);
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
            const currentPulse = profileSnap.data().crediPulse || 0;
            await updateDoc(profileRef, { crediPulse: Math.max(0, currentPulse + points) });
        }
    }

    return NextResponse.redirect(`${BASE_URL}/feedback/gracias`);

  } catch (error) {
    console.error("Error al procesar el token de feedback:", error);
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.redirect(`${BASE_URL}/feedback/error?message=Enlace inválido o expirado`);
    }
    return NextResponse.redirect(`${BASE_URL}/feedback/error?message=Ocurrió un error al procesar tu respuesta`);
  }
}
