import { NextResponse } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';

interface CommentPayload {
  appointmentId: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, comment } = body;

    if (!token || !comment) {
      return NextResponse.json({ error: 'Token y comentario son requeridos.' }, { status: 400 });
    }

    const payload = jwt.verify(token, JWT_SECRET) as CommentPayload;
    const { appointmentId } = payload;

    const appointmentRef = doc(db, 'appointments', appointmentId);
    const appointmentSnap = await getDoc(appointmentRef);

    if (!appointmentSnap.exists()) {
      return NextResponse.json({ error: 'La cita no fue encontrada.' }, { status: 404 });
    }

    await updateDoc(appointmentRef, {
      feedbackComment: comment,
    });

    return NextResponse.json({ success: true, message: 'Comentario guardado.' });

  } catch (error: any) {
    console.error("Error al guardar el comentario:", error);
    if (error.name === 'JsonWebTokenError') {
      return NextResponse.json({ error: 'Token inválido.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}
