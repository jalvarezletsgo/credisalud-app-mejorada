'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { doc, getDoc, collection, addDoc, Timestamp } from "firebase/firestore";
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useFirebase } from '@/app/providers'; 
import { db } from "@/firebase/config";

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"

// --- Iconos para la UI ---
const HospitalIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 3V7a2 2 0 0 1-2 2H2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4" />
    <path d="M12 2v20" />
    <path d="M12 8H4" />
    <path d="M12 16H4" />
    <path d="M16 12h4" />
  </svg>
);

const StarIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export default function DoctorProfilePage() {
  const { user } = useFirebase(); 
  const params = useParams();
  const router = useRouter();
  const functions = getFunctions();
  const doctorId = params.doctorId as string;

  const [doctorData, setDoctorData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [loadingTimes, setLoadingTimes] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cargar datos del doctor
  useEffect(() => {
    if (doctorId) {
      const fetchDoctorData = async () => {
        const doctorDocRef = doc(db, "doctors", doctorId);
        const doctorDocSnap = await getDoc(doctorDocRef);
        if (doctorDocSnap.exists()) {
          setDoctorData(doctorDocSnap.data());
        } else {
          console.error("No se encontró el doctor!");
        }
        setLoading(false);
      };
      fetchDoctorData();
    }
  }, [doctorId]);

  // Cargar horarios disponibles cuando cambia la fecha
  const fetchAvailableSlots = useCallback(async (date: Date) => {
      if (!doctorId) return;
      setLoadingTimes(true);
      setSelectedTime(null); // Resetea la hora seleccionada
      try {
          const getAvailableSlots = httpsCallable(functions, 'getAvailableSlots');
          const dateString = date.toISOString().split('T')[0]; // "YYYY-MM-DD"
          const result = await getAvailableSlots({ doctorId, date: dateString });
          const slots = (result.data as any).availableSlots || [];
          setAvailableTimes(slots);
      } catch (error) {
          console.error("Error al obtener horarios:", error);
          setAvailableTimes([]); // En caso de error, no mostrar horarios
      }
      setLoadingTimes(false);
  }, [doctorId, functions]);

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots(selectedDate);
    }
  }, [selectedDate, fetchAvailableSlots]);


  const handleSchedule = async () => {
    if (!selectedDate || !selectedTime || !paymentMethod) {
      alert("Por favor, selecciona fecha, hora y método de pago.");
      return;
    }
    if (!user) {
        alert("Necesitas iniciar sesión para agendar una cita.");
        router.push("/login");
        return;
    }
    setIsSubmitting(true);
    try {
        const [hours, minutes] = selectedTime.split(':').map(Number);
        const appointmentDateTime = new Date(selectedDate);
        appointmentDateTime.setHours(hours, minutes, 0, 0);
        await addDoc(collection(db, "appointments"), {
            doctorId: doctorId,
            doctorName: doctorData.name,
            patientUid: user.uid, 
            patientName: user.displayName || 'Usuario sin nombre',
            patientEmail: user.email,
            appointmentDate: Timestamp.fromDate(appointmentDateTime),
            status: 'agendada',
            paymentMethod: paymentMethod,
            createdAt: Timestamp.now(),
        });
        alert("¡Cita agendada con éxito! Recibirás un correo de confirmación.");
        router.push("/dashboard");
    } catch (error) {
        console.error("Error al agendar la cita:", error);
        alert("Hubo un error al agendar tu cita. Por favor, inténtalo de nuevo.");
        setIsSubmitting(false);
    }
  };
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Cargando perfil del doctor...</div>;
  }

  if (!doctorData) {
     return <div className="flex items-center justify-center min-h-screen">Doctor no encontrado.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            {/* Perfil del Doctor */}
          </div>
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Agendar Consulta de Evaluación</CardTitle>
                <CardDescription>Selecciona una fecha y hora para tu consulta con {doctorData.name}.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">1. Elige una fecha</h3>
                   <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date: Date) => date < new Date(new Date().setHours(0,0,0,0))}
                    className="rounded-md border"
                  />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">2. Elige una hora</h3>
                  {loadingTimes ? (
                    <div className="text-center text-gray-500">Buscando horarios...</div>
                  ) : availableTimes.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {availableTimes.map(time => (
                        <Button 
                          key={time} 
                          variant={selectedTime === time ? "default" : "outline"}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">No hay horarios disponibles para este día.</div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold mb-2">3. Forma de Pago</h3>
                  {/* ... botones de pago ... */}
                </div>
                <Button size="lg" className="w-full" onClick={handleSchedule} disabled={isSubmitting || !selectedTime}>
                    {isSubmitting ? 'Agendando...' : 'Confirmar Cita'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
