'use client';

import React, { useState } from 'react';
import { SpecialistSelector } from './components/specialist-selector';
import { DoctorAndScheduleSelector } from './components/doctor-and-schedule-selector';
import { PaymentSelector } from './components/payment-selector';
import { Button } from '@/components/ui/button';
import { useToast } from "@/components/ui/use-toast";

// Contexto y Servicios
import { useAuth } from '@/context/AuthContext';
import { createAppointment } from '@/features/appointments/services/appointmentService';
// TIPOS CORREGIDOS
import type { DoctorProfileForClient as DoctorProfile } from '@/features/doctors/actions';
import type { TimeSlot } from '@/features/schedules/services/scheduleService';
import type { NewAppointmentData } from '@/features/appointments/services/appointmentService';

// --- Interfaces de Tipado ---
interface Selection {
  specialtyId: string | null;
  cityId: string | null;
  consultationType: string | null;
}

interface ScheduledAppointment {
  doctor: DoctorProfile;
  date: Date;
  slot: TimeSlot;
}

interface PaymentDetails {
  method: string | null;
  reference?: string;
}


// --- Componente de Resumen ---
const AppointmentSummary = ({ 
    selection, 
    scheduledAppointment,
    paymentMethod,
    onConfirm, 
    isConfirming,
}: { 
    selection: Selection, 
    scheduledAppointment: ScheduledAppointment | null,
    paymentMethod: string | null, 
    onConfirm: () => void,
    isConfirming: boolean,
}) => {
  const { doctor, date, slot } = scheduledAppointment || {};

  const isButtonDisabled = !scheduledAppointment || !paymentMethod || isConfirming;
  
  const totalAmount = paymentMethod === 'referido' 
    ? '$0.00' 
    : doctor?.doctorInfo?.consultationPrice 
      ? `$${doctor.doctorInfo.consultationPrice.toFixed(2)}`
      : '$0.00';

  return (
    <aside className="w-full lg:w-1/3 p-6 bg-gray-50 rounded-lg shadow-md h-fit">
      <h2 className="text-xl font-bold mb-4">Resumen de tu Cita</h2>
      <div className="space-y-3 text-gray-600">
        <div className="flex justify-between">
          <span>Doctor(a):</span>
          <span className="font-semibold">{doctor?.nombre ? `${doctor.nombre} ${doctor.apellido}` : '--'}</span>
        </div>
        <div className="flex justify-between">
          <span>Fecha y Hora:</span>
          <span className="font-semibold">
            {date && slot ? 
              `${new Date(date).toLocaleDateString('es-ES')} a las ${new Date(slot.time).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` 
              : '--'}
          </span>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between text-lg font-bold">
          <span>Total a Pagar:</span>
          <span>{totalAmount}</span>
        </div>
      </div>
      <Button 
          className="w-full mt-6 font-bold py-2 px-4 rounded-lg"
          disabled={isButtonDisabled}
          onClick={onConfirm}
      >
          {isConfirming ? 'Confirmando Cita...' : 'Confirmar Cita'}
      </Button>
       <div className="mt-4 text-center text-sm text-gray-500">
          <p>¿Tienes dudas? <a href="#" className="text-blue-600 font-semibold">Contáctanos</a></p>
      </div>
    </aside>
  );
};

// --- *** NUEVO PANEL DE DEPURACIÓN *** ---
const DebugPanel = ({ data }: { data: any }) => {
  if (!data) return null;

  return (
    <div className="mt-8 p-4 bg-gray-800 text-white rounded-lg shadow-inner">
      <h3 className="font-bold text-lg text-yellow-300 mb-2">PANEL DE DEPURACIÓN: Respuesta del Servidor</h3>
      <pre className="text-xs whitespace-pre-wrap">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
};


// --- Página Principal ---
export default function BookAppointmentPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  const [selection, setSelection] = useState<Selection>({ specialtyId: null, cityId: null, consultationType: null });
  const [scheduledAppointment, setScheduledAppointment] = useState<ScheduledAppointment | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({ method: null });
  const [isConfirming, setIsConfirming] = useState(false);
  
  // Nuevo estado para los datos de depuración
  const [debugData, setDebugData] = useState<any>(null);

  const isStep3Active = !!(selection.specialtyId && selection.cityId && selection.consultationType);
  const isStep4Active = !!scheduledAppointment;

  const handleConfirmAppointment = async () => {
    if (!user || !userProfile || !scheduledAppointment || !selection.specialtyId || !selection.cityId || !selection.consultationType || !paymentDetails.method) {
        toast({
            title: "Faltan datos",
            description: "Por favor, completa todos los pasos antes de confirmar.",
            variant: "destructive",
        });
        return;
    }
    
    if (paymentDetails.method === 'pago_movil' && !paymentDetails.reference) {
        toast({
            title: "Falta Referencia de Pago",
            description: "Por favor, ingresa el número de referencia de tu Pago Móvil.",
            variant: "destructive",
        });
        return;
    }

    setIsConfirming(true);

    const appointmentData: NewAppointmentData = {
        doctor: scheduledAppointment.doctor,
        date: scheduledAppointment.date,
        slot: scheduledAppointment.slot,
        specialtyId: selection.specialtyId,
        cityId: selection.cityId,
        consultationType: selection.consultationType,
        paymentMethod: paymentDetails.method,
        paymentReference: paymentDetails.reference,
        patient: userProfile,
    };

    try {
        const appointmentId = await createAppointment(appointmentData);
        toast({
            title: "¡Cita Agendada!",
            description: `Tu cita con ${appointmentData.doctor.nombre} está pendiente de confirmación. Te notificaremos pronto.`,
        });

        setSelection({ specialtyId: null, cityId: null, consultationType: null });
        setScheduledAppointment(null);
        setPaymentDetails({ method: null });
        setDebugData(null); // Limpiar panel de depuración
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "No se pudo guardar tu cita. Por favor, intenta de nuevo.";
        toast({
            title: "Error al agendar",
            description: errorMessage,
            variant: "destructive",
        });
    } finally {
        setIsConfirming(false);
    }
  };

  return (
    <div className="p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-6">Agenda tu Cita</h1>
        <div className="flex flex-col lg:flex-row gap-8">
            <main className="w-full lg:w-2/3">
                <div className="space-y-8">
                    <SpecialistSelector 
                        onSelectionChange={setSelection}
                        onDebugData={setDebugData} // Conectamos la prop de depuración
                    />
                    
                    {/* Mostramos el panel de depuración */}
                    <DebugPanel data={debugData} />

                    <div className={`${!isStep3Active && 'opacity-50 pointer-events-none'}`}>
                        <DoctorAndScheduleSelector 
                            specialtyId={selection.specialtyId!} 
                            cityId={selection.cityId!} 
                            onScheduleSelect={setScheduledAppointment}
                        />
                    </div>
                    <PaymentSelector 
                        isActive={isStep4Active} 
                        onPaymentChange={setPaymentDetails} 
                    />
                </div>
            </main>
            <AppointmentSummary 
                selection={selection} 
                scheduledAppointment={scheduledAppointment} 
                paymentMethod={paymentDetails.method}
                onConfirm={handleConfirmAppointment}
                isConfirming={isConfirming}
            />
        </div>
    </div>
  );
}
