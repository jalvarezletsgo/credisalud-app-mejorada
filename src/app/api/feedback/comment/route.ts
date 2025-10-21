
import { NextResponse } from 'next/server';
import * as jwt from 'jsonwebtoken';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

const JWT_SECRET = process.env.JWT_SECRET || 'este-es-un-secreto-muy-largo-y-seguro-para-el-desarrollo';

interface CommentPayload {
  appointmentId: string;
  patientId: string; 
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, comment } = body;

    if (!token || !comment) {
      return NextResponse.json({ error: 'Faltan datos (token o comentario).' }, { status: 400 });
    }

    const payload = jwt.verify(token, JWT_SECRET) as CommentPayload;
    const { appointmentId } = payload;

    const appointmentRef = doc(db, 'appointments', appointmentId);

    // Verificar que la cita existe antes de actualizarla
    const appointmentSnap = await getDoc(appointmentRef);
    if (!appointmentSnap.exists()) {
      return NextResponse.json({ error: 'La cita no fue encontrada.' }, { status: 404 });
    }

    // Actualizar la cita con el nuevo comentario
    await updateDoc(appointmentRef, {
      feedbackComment: comment.trim(),
    });

    return NextResponse.json({ success: true, message: 'Comentario guardado con éxito.' });

  } catch (error) {
    console.error("Error al guardar el comentario:", error);
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ error: 'Token inválido o expirado.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}
