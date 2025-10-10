
'use client'

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import Link from 'next/link';

type ConfirmationStatus = 'loading' | 'success' | 'error' | 'already_confirmed';

interface Appointment {
  status: string;
  appointmentDate: Timestamp;
}

export default function ConfirmAppointmentPage() {
  const { firestore } = useFirebase();
  const params = useParams();
  const router = useRouter();
  const appointmentId = params.id as string;

  const [status, setStatus] = useState<ConfirmationStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const confirmAppointment = useCallback(async () => {
    if (!firestore || !appointmentId) {
      setStatus('error');
      setErrorMessage('La información para confirmar la cita es inválida.');
      return;
    }

    try {
      const appointmentRef = doc(firestore, 'appointments', appointmentId);
      const appointmentSnap = await getDoc(appointmentRef);

      if (!appointmentSnap.exists()) {
        setStatus('error');
        setErrorMessage('La cita que intentas confirmar no existe o fue eliminada.');
        return;
      }
      
      const appointmentData = appointmentSnap.data() as Appointment;
      
      if (appointmentData.status === 'confirmed') {
        setStatus('already_confirmed');
        return;
      }

      // Evitar confirmar citas ya canceladas o atendidas
      if (['cancelled', 'atendida'].includes(appointmentData.status)) {
        setStatus('error');
        setErrorMessage(`Esta cita ya fue marcada como "${appointmentData.status}". No se puede confirmar.`);
        return;
      }

      await updateDoc(appointmentRef, { status: 'confirmed' });
      setStatus('success');

    } catch (error) {
      console.error("Error confirming appointment:", error);
      setStatus('error');
      setErrorMessage('Hubo un problema de conexión al confirmar tu cita. Por favor, contacta a soporte si el problema persiste.');
    }
  }, [firestore, appointmentId]);

  useEffect(() => {
    confirmAppointment();
  }, [confirmAppointment]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
            <p className="text-lg font-semibold">Confirmando tu asistencia...</p>
            <p className="text-muted-foreground">Estamos actualizando el estado de tu cita. ¡Gracias por tu paciencia!</p>
          </div>
        );
      case 'success':
        return (
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
            <p className="text-lg font-semibold">¡Asistencia Confirmada!</p>
            <p className="text-muted-foreground">Tu cita ha sido confirmada exitosamente. ¡Has ganado puntos en tu Credi-Pulso por tu compromiso!</p>
          </div>
        );
      case 'already_confirmed':
        return (
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <Info className="h-12 w-12 text-blue-600" />
            <p className="text-lg font-semibold">Cita Ya Confirmada</p>
            <p className="text-muted-foreground">Esta cita ya había sido confirmada previamente. No se requiere ninguna otra acción.</p>
          </div>
        );
      case 'error':
        return (
          <div className="flex flex-col items-center justify-center text-center space-y-4">
            <AlertTriangle className="h-12 w-12 text-red-600" />
            <p className="text-lg font-semibold">Error al Confirmar</p>
            <p className="text-muted-foreground">{errorMessage}</p>
          </div>
        );
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Confirmación de Cita</CardTitle>
          <CardDescription className="text-center">CrediSalud - Tu Ecosistema de Bienestar</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          {renderContent()}
        </CardContent>
        <CardFooter className="flex justify-center">
            <Button asChild>
                <Link href="/dashboard/client">Ir a mi Panel de Cliente</Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
