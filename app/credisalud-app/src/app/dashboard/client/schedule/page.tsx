
'use client'

import { useState, useEffect, useMemo } from 'react';
import { useFirebase } from '@/app/providers';
import { collection, doc, getDoc, getDocs, query, where, addDoc, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Loader2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { useRouter } from 'next/navigation';

// --- Tipos y Helpers ---
interface Specialty { id: string; name: string; }
interface Doctor { uid: string; nombre: string; apellido?: string; specialty?: string; availability?: Availability; }
type Availability = { [key: string]: { start: string; end: string } };

const DAY_MAP = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

const generateTimeSlots = (start: string, end: string, interval: number = 60): string[] => {
    const slots = [];
    if (!start || !end) return slots;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    let current = new Date();
    current.setHours(startH, startM, 0, 0);
    const endDate = new Date();
    endDate.setHours(endH, endM, 0, 0);
    while (current < endDate) {
        slots.push(current.toTimeString().substring(0, 5));
        current.setMinutes(current.getMinutes() + interval);
    }
    return slots;
};


export default function ScheduleAppointmentPage() {
  const { firestore, user } = useFirebase();
  const router = useRouter();

  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [loadingSpecialties, setLoadingSpecialties] = useState(true);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => { 
    if (!firestore) return;
    const fetchSpecialties = async () => {
      setLoadingSpecialties(true);
      const querySnapshot = await getDocs(collection(firestore, 'specialties'));
      setSpecialties(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Specialty)));
      setLoadingSpecialties(false);
    };
    fetchSpecialties();
  }, [firestore]);

  useEffect(() => { 
    if (!firestore || !selectedSpecialty) {
        setDoctors([]); setSelectedDoctorId(null); return;
    }
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      const specialtyDoc = await getDoc(doc(firestore, "specialties", selectedSpecialty));
      if (!specialtyDoc.exists()) {
        setLoadingDoctors(false);
        setDoctors([]);
        return;
      }
      const specialtyName = specialtyDoc.data().name;

      const q = query(collection(firestore, 'profiles'), where('role', '==', 'Doctor'), where('specialty', '==', specialtyName));
      const querySnapshot = await getDocs(q);
      setDoctors(querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as Doctor)));
      setLoadingDoctors(false);
    };
    fetchDoctors();
  }, [firestore, selectedSpecialty]);

  useEffect(() => {
    const fetchAvailability = async () => {
        if (!firestore || !selectedDoctorId || !selectedDate) {
            setAvailableTimes([]);
            setSelectedTime(null);
            return;
        }

        setLoadingTimes(true);
        setSelectedTime(null);

        try {
            const doctorProfileRef = doc(firestore, 'profiles', selectedDoctorId);
            const doctorSnap = await getDoc(doctorProfileRef);
            const doctorData = doctorSnap.exists() ? doctorSnap.data() : null;

            if (!doctorData?.availability) {
                setAvailableTimes([]);
                toast.error("La disponibilidad del doctor no está configurada.");
                setLoadingTimes(false);
                return;
            }

            const dayOfWeek = DAY_MAP[selectedDate.getDay()];
            const daySchedule = doctorData.availability[dayOfWeek];

            if (!daySchedule) {
                setAvailableTimes([]);
                setLoadingTimes(false);
                return;
            }

            const allPossibleSlots = generateTimeSlots(daySchedule.start, daySchedule.end);
            
            const startOfDay = new Date(selectedDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(selectedDate);
            endOfDay.setHours(23, 59, 59, 999);

            const appointmentsQuery = query(
                collection(firestore, 'appointments'),
                where('selectedDoctorId', '==', selectedDoctorId),
                where('appointmentDate', '>=', Timestamp.fromDate(startOfDay)),
                where('appointmentDate', '<=', Timestamp.fromDate(endOfDay))
            );

            const appointmentsSnapshot = await getDocs(appointmentsQuery);
            const bookedTimes = new Set(
                appointmentsSnapshot.docs.map(doc => {
                    const apptDate = doc.data().appointmentDate.toDate();
                    return apptDate.toTimeString().substring(0, 5);
                })
            );
            
            const finalAvailableTimes = allPossibleSlots.filter(time => !bookedTimes.has(time));
            setAvailableTimes(finalAvailableTimes);

        } catch (error) {
            console.error("Error fetching availability:", error);
            setAvailableTimes([]);
            toast.error("No se pudo cargar la disponibilidad.");
        } finally {
            setLoadingTimes(false);
        }
    };

    fetchAvailability();
  }, [selectedDoctorId, selectedDate, firestore]);


  const handleConfirmAppointment = async () => {
    if (!firestore || !user || !selectedSpecialty || !selectedDoctorId || !selectedDate || !selectedTime) {
        toast.error("Faltan datos para confirmar la cita.");
        return;
    }
    setIsConfirming(true);
    
    const doctorInfo = doctors.find(d => d.uid === selectedDoctorId);
    const specialtyInfo = specialties.find(s => s.id === selectedSpecialty);

    if (!doctorInfo || !specialtyInfo) {
        toast.error("No se pudo encontrar la información del doctor o la especialidad.");
        setIsConfirming(false);
        return;
    }

    try {
        const [hours, minutes] = selectedTime.split(':').map(Number);
        const appointmentDateTime = new Date(selectedDate);
        appointmentDateTime.setHours(hours, minutes, 0, 0);
        
        // CORRECCIÓN: Usar datos del perfil del usuario logueado
        const patientProfileRef = doc(firestore, 'profiles', user.uid);
        const patientProfileSnap = await getDoc(patientProfileRef);
        const patientProfile = patientProfileSnap.exists() ? patientProfileSnap.data() : {};
        
        const patientName = patientProfile.nombre || user.displayName?.split(' ')[0] || user.email;
        const patientLastName = patientProfile.apellido || user.displayName?.split(' ').slice(1).join(' ') || '';


        await addDoc(collection(firestore, "appointments"), {
            // IDs para referencias
            patientUid: user.uid,
            selectedDoctorId: selectedDoctorId,
            selectedSpecialtyId: selectedSpecialty,
            // Datos denormalizados para fácil acceso y visualización
            patientName: patientName,
            patientLastName: patientLastName,
            patientEmail: user.email,
            doctorName: `${doctorInfo.nombre} ${doctorInfo.apellido || ''}`.trim(),
            selectedSpecialty: specialtyInfo.name,
            // Datos de la cita
            appointmentDate: Timestamp.fromDate(appointmentDateTime),
            status: "agendada",
            paymentMethod: "clinic_payment_pending", // Estado por defecto
            createdAt: Timestamp.now(),
        });

      toast.success("¡Cita agendada con éxito! Has ganado puntos en tu Credi-Pulso.", {
        description: "Revisa tu panel para ver tu puntaje actualizado.",
        action: {
          label: "Ver Mi Panel",
          onClick: () => router.push('/dashboard/client'),
        },
      });

      // Resetear estado para una nueva cita
      setSelectedSpecialty(null); 
      setSelectedDoctorId(null); 
      setSelectedDate(undefined); 
      setSelectedTime(null);

    } catch (error) {
      console.error("Error creating appointment:", error);
      toast.error("Hubo un problema al agendar tu cita. Inténtalo de nuevo.");
    }
    setIsConfirming(false);
  };

  const summaryData = useMemo(() => {
    if (!selectedSpecialty || !selectedDoctorId || !selectedDate || !selectedTime) return null;
    const doctor = doctors.find(d => d.uid === selectedDoctorId);
    return {
        specialty: specialties.find(s => s.id === selectedSpecialty)?.name,
        doctor: doctor,
        date: selectedDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
        time: selectedTime
    }
  }, [selectedSpecialty, selectedDoctorId, selectedDate, selectedTime, specialties, doctors]);


  return (
    <div className="container mx-auto py-8">
      <Toaster richColors />
      <Card className="max-w-4xl mx-auto"> 
        <CardHeader>
            <CardTitle>Agendar Nueva Cita</CardTitle>
            <CardDescription>Completa los siguientes pasos para encontrar tu cita ideal.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          <div className="space-y-4">
             <h3 className="text-lg font-semibold flex items-center"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white mr-3">1</span>Selecciona la Especialidad</h3>
            {loadingSpecialties ? <div className="pl-11"><Loader2 className="h-5 w-5 animate-spin"/></div> : 
            <div className="pl-11"><Select onValueChange={(val: string) => {setSelectedSpecialty(val); setSelectedDoctorId(null); setSelectedDate(undefined); setSelectedTime(null);}} value={selectedSpecialty || ''}><SelectTrigger className="w-full md:w-1/2"><SelectValue placeholder="Elige una especialidad..." /></SelectTrigger><SelectContent>{specialties.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select></div>}
          </div>
          
           <div className={`space-y-4 ${!selectedSpecialty ? 'opacity-50 cursor-not-allowed' : ''}`}>
             <h3 className="text-lg font-semibold flex items-center"><span className={`flex h-8 w-8 items-center justify-center rounded-full mr-3 ${selectedSpecialty ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>2</span>Selecciona el Doctor</h3>
            <div className="pl-11">
              {!selectedSpecialty ? <p className="text-sm text-muted-foreground">Completa el paso anterior.</p> : loadingDoctors ? <Loader2 className="h-5 w-5 animate-spin" /> : doctors.length > 0 ? <Select onValueChange={(val: string) => {setSelectedDoctorId(val); setSelectedDate(undefined); setSelectedTime(null);}} value={selectedDoctorId || ''}><SelectTrigger className="w-full md:w-1/2"><SelectValue placeholder="Elige un doctor..." /></SelectTrigger><SelectContent>{doctors.map(d => <SelectItem key={d.uid} value={d.uid}>{`${d.nombre} ${d.apellido || ''}`.trim()}</SelectItem>)}</SelectContent></Select> : <p className="text-sm text-red-500">No hay doctores para esta especialidad.</p>}
            </div>
          </div>

           <div className={`space-y-4 ${!selectedDoctorId ? 'opacity-50 cursor-not-allowed' : ''}`}>
             <h3 className="text-lg font-semibold flex items-center"><span className={`flex h-8 w-8 items-center justify-center rounded-full mr-3 ${selectedDoctorId ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>3</span>Elige la Fecha y Hora</h3>
             <div className="pl-11">
                {!selectedDoctorId ? <p className="text-sm text-muted-foreground">Completa los pasos anteriores.</p> : 
                <div className="grid md:grid-cols-2 gap-8 items-start">
                    <Calendar mode="single" selected={selectedDate} onSelect={date => { setSelectedDate(date); }} className="rounded-md border justify-center" disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}/>
                    {selectedDate && <div className="flex flex-col space-y-2"> <h4 className="font-semibold">Horarios disponibles para {selectedDate.toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric' })}</h4> {loadingTimes ? <div className="flex items-center space-x-2 pt-4"><Loader2 className="h-5 w-5 animate-spin" /><span>Buscando...</span></div> : availableTimes.length > 0 ? <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-2">{availableTimes.map(time => <Button key={time} variant={selectedTime === time ? 'default' : 'outline'} onClick={() => setSelectedTime(time)}>{time}</Button>)}</div> : <p className="text-sm text-muted-foreground pt-4">No hay horarios disponibles para este día. El doctor podría no trabajar o ya está completamente reservado.</p>} </div>}
                </div>}
            </div>
          </div>
          
          {summaryData && (
             <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white mr-3">4</span>Confirma tu Cita</h3>
                <div className="pl-11 p-4 border rounded-lg bg-gray-50 space-y-2 text-sm">
                    <p><strong>Paciente:</strong> {user?.displayName || user?.email}</p>
                    <p><strong>Especialidad:</strong> {summaryData.specialty}</p>
                    <p><strong>Doctor:</strong> {`${summaryData.doctor?.nombre} ${summaryData.doctor?.apellido || ''}`.trim()}</p>
                    <p><strong>Fecha y Hora:</strong> <span className="font-bold">{summaryData.date} a las {summaryData.time}</span></p>
                    <p className="text-xs text-muted-foreground pt-2">Se creará una cita con estado "Agendada". La forma de pago se definirá posteriormente.</p>
                </div>
            </div>
          )}

        </CardContent>
        <CardFooter className="flex justify-end pt-4 border-t">
            <Button onClick={handleConfirmAppointment} disabled={!summaryData || isConfirming}>
                {isConfirming ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Agendando y Sumando Puntos...</> : 'Confirmar Cita'}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

    
