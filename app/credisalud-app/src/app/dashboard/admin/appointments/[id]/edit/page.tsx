
'use client'

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers';
import { doc, getDoc, updateDoc, collection, getDocs, query, where, Timestamp } from 'firebase/firestore';

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, ArrowLeftIcon, HeartPulse, ShieldCheck } from 'lucide-react';
import { Toaster, toast } from "sonner";


// --- Tipos ---
interface Appointment {
  patientUid: string;
  patientEmail: string;
  patientName: string;
  patientLastName: string;
  selectedSpecialtyId: string;
  selectedSpecialty: string;
  selectedDoctorId: string;
  appointmentDate: Timestamp;
  paymentMethod: string;
  doctorName: string;
}
interface PatientProfile {
  crediPulse: number;
  appointmentsAttended: number;
  appointmentsMissed: number;
}
interface Specialty { id: string; name: string; }
interface Doctor { uid: string; nombre: string; apellido?: string; }
interface PaymentMethod { id: string; name: string; }

// --- Datos ---
const paymentMethods: PaymentMethod[] = [
    { id: 'clinic_payment', name: 'Pago en Clínica' },
    { id: 'transfer', name: 'Transferencia Bancaria' },
    { id: 'credit_card', name: 'Tarjeta de Crédito' }
];

const CrediPulseInfoCard = ({ profile }: { profile: PatientProfile | null }) => (
    <Card className="bg-gray-50/50">
        <CardHeader>
            <CardTitle className="flex items-center text-lg">
                <HeartPulse className="mr-2 text-red-500"/>
                Credi-Pulso del Paciente
            </CardTitle>
            <CardDescription>
                El historial del paciente afecta su Credi-Pulso, que desbloquea beneficios.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-center space-x-4 p-4 rounded-lg bg-white">
                <div className="text-center">
                    <p className="text-3xl font-bold text-blue-600">{profile?.crediPulse ?? 0}</p>
                    <p className="text-xs text-muted-foreground">Puntos</p>
                </div>
                <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">{profile?.appointmentsAttended ?? 0}</p>
                    <p className="text-xs text-muted-foreground">Asistidas</p>
                </div>
                <div className="text-center">
                    <p className="text-3xl font-bold text-red-600">{profile?.appointmentsMissed ?? 0}</p>
                    <p className="text-xs text-muted-foreground">Perdidas</p>
                </div>
            </div>
            <div className="text-center text-sm p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg">
                <ShieldCheck className="inline-block h-5 w-5 mr-1" />
                La puntualidad y asistencia mantienen el Credi-Pulso saludable. ¡Motiva al paciente a confirmar y asistir!
            </div>
        </CardContent>
    </Card>
);

export default function EditAppointmentPage() {
  const { firestore } = useFirebase();
  const params = useParams();
  const router = useRouter();
  const appointmentId = params.id as string;

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string>('');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchDoctorsForSpecialty = useCallback(async (specialtyId: string) => {
    if (!firestore || !specialtyId) {
      setDoctors([]);
      return;
    }
    try {
      const specialtyDoc = await getDoc(doc(firestore, 'specialties', specialtyId));
      if (!specialtyDoc.exists()) {
        toast.error("La especialidad seleccionada ya no existe.");
        setDoctors([]);
        return;
      }
      const specialtyName = specialtyDoc.data().name;

      const q = query(
        collection(firestore, 'profiles'),
        where('role', '==', 'Doctor'),
        where('specialty', '==', specialtyName)
      );
      const doctorsSnap = await getDocs(q);
      const doctorsList = doctorsSnap.docs.map(docSnap => ({ uid: docSnap.id, ...docSnap.data() } as Doctor));
      setDoctors(doctorsList);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      toast.error("Error al cargar los doctores para la especialidad seleccionada.");
      setDoctors([]);
    }
  }, [firestore]);

  useEffect(() => {
    if (!firestore || !appointmentId) return;

    const fetchInitialData = async () => {
      setLoading(true);
      try {
        // 1. Cargar todas las especialidades disponibles
        const specialtiesSnap = await getDocs(collection(firestore, 'specialties'));
        const specialtiesList = specialtiesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Specialty));
        setSpecialties(specialtiesList);

        // 2. Cargar la cita específica
        const appointmentRef = doc(firestore, 'appointments', appointmentId);
        const appointmentSnap = await getDoc(appointmentRef);

        if (!appointmentSnap.exists()) {
          toast.error("La cita que intentas editar no fue encontrada.");
          router.push('/dashboard/admin/appointments');
          return;
        }
        
        const appData = appointmentSnap.data() as Appointment;
        setAppointment(appData);

        // 3. Cargar perfil del paciente si existe
        if (appData.patientUid) {
            const profileRef = doc(firestore, 'profiles', appData.patientUid);
            const profileSnap = await getDoc(profileRef);
            if (profileSnap.exists()) {
                const data = profileSnap.data();
                setPatientProfile({
                    crediPulse: data.crediPulse || 0,
                    appointmentsAttended: data.appointmentsAttended || 0,
                    appointmentsMissed: data.appointmentsMissed || 0,
                });
            }
        }
        
        // 4. Poblar el estado del formulario con los datos de la cita
        setSelectedSpecialtyId(appData.selectedSpecialtyId);
        const appDate = appData.appointmentDate.toDate();
        setSelectedDate(appDate);
        setSelectedTime(appDate.toTimeString().substring(0, 5));
        setSelectedPaymentMethod(appData.paymentMethod || 'clinic_payment');
        
        // 5. Cargar los doctores para la especialidad de la cita
        if (appData.selectedSpecialtyId) {
            await fetchDoctorsForSpecialty(appData.selectedSpecialtyId);
            // Establecer el doctor seleccionado después de que la lista de doctores se haya cargado
            setSelectedDoctorId(appData.selectedDoctorId);
        }

      } catch (error) {
        console.error("Error grave al cargar datos de la cita:", error);
        toast.error("Error al cargar los datos de la cita.");
        router.push('/dashboard/admin/appointments');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [firestore, appointmentId, router, fetchDoctorsForSpecialty]);


  const handleSpecialtyChange = (newSpecialtyId: string) => {
    setSelectedSpecialtyId(newSpecialtyId);
    setSelectedDoctorId(''); 
    setDoctors([]); 
    fetchDoctorsForSpecialty(newSpecialtyId);
  };


  const handleSaveChanges = async () => {
    if (!firestore || !appointment || !selectedDate || !selectedTime || !selectedDoctorId || !selectedSpecialtyId) {
        toast.error("Faltan datos para guardar la cita. Revisa la especialidad, doctor, fecha y hora.");
        return;
    }
    
    setIsSaving(true);
    try {
        const [hours, minutes] = selectedTime.split(':').map(Number);
        const newAppointmentDate = new Date(selectedDate);
        newAppointmentDate.setHours(hours, minutes, 0, 0);

        const doctorInfo = doctors.find(d => d.uid === selectedDoctorId);
        const specialtyInfo = specialties.find(spec => spec.id === selectedSpecialtyId);

        if (!doctorInfo || !specialtyInfo) {
            toast.error("La información del doctor o especialidad no es válida. Vuelve a seleccionarlos.");
            setIsSaving(false);
            return;
        }

        const appointmentRef = doc(firestore, 'appointments', appointmentId);
        await updateDoc(appointmentRef, {
            selectedSpecialtyId: selectedSpecialtyId,
            selectedSpecialty: specialtyInfo.name,
            selectedDoctorId: selectedDoctorId,
            doctorName: `${doctorInfo.nombre} ${doctorInfo.apellido || ''}`.trim(),
            appointmentDate: Timestamp.fromDate(newAppointmentDate),
            paymentMethod: selectedPaymentMethod,
            status: 'agendada' 
        });

        toast.success("¡Cita actualizada!", {
          description: "El paciente recibirá una notificación para confirmar los cambios.",
        });
        router.push('/dashboard/admin/appointments');

    } catch (error) {
        console.error("Error saving changes:", error);
        toast.error("No se pudieron guardar los cambios. Inténtalo de nuevo.");
    } finally {
        setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="ml-4 text-lg">Cargando datos de la cita...</p>
      </div>
    );
  }
  
  if (!appointment) {
     return <div className="flex items-center justify-center h-screen">No se pudo cargar la cita. Por favor, vuelve a intentarlo.</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <Toaster richColors />
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeftIcon className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold ml-4">Editar Cita</h1>
      </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>Editando Cita de {appointment.patientName} {appointment.patientLastName}</CardTitle>
          <CardDescription>Modifica los detalles de la cita y guarda los cambios. El paciente será notificado para que confirme su asistencia.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="specialty">Especialidad</Label>
                  <Select value={selectedSpecialtyId} onValueChange={handleSpecialtyChange}>
                    <SelectTrigger id="specialty"><SelectValue placeholder="Selecciona una especialidad..." /></SelectTrigger>
                    <SelectContent>
                      {specialties.map(spec => (
                        <SelectItem key={spec.id} value={spec.id}>{spec.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor">Doctor</Label>
                  <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId} disabled={!selectedSpecialtyId || doctors.length === 0}>
                    <SelectTrigger id="doctor"><SelectValue placeholder={!selectedSpecialtyId ? "Selecciona una especialidad primero" : (doctors.length > 0 ? "Selecciona un doctor..." : "No hay doctores disponibles")} /></SelectTrigger>
                    <SelectContent>
                      {doctors.map(doc => (
                        <SelectItem key={doc.uid} value={doc.uid}>{`${doc.nombre} ${doc.apellido || ''}`.trim()}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="time">Hora</Label>
                    <Input id="time" type="time" value={selectedTime} onChange={(e) => setSelectedTime(e.target.value)} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="payment">Forma de Pago</Label>
                     <Select value={selectedPaymentMethod} onValueChange={setSelectedPaymentMethod}>
                      <SelectTrigger id="payment"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map(method => (
                          <SelectItem key={method.id} value={method.id}>{method.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                </div>
              </div>

              <div className="space-y-2 flex flex-col items-center">
                <Label>Fecha</Label>
                <div className="rounded-md border w-fit">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                  />
                </div>
              </div>
          </div>

          <div className="mt-8">
              <CrediPulseInfoCard profile={patientProfile} />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end space-x-2 border-t pt-6">
          <Button variant="ghost" onClick={() => router.back()}>Cancelar</Button>
          <Button onClick={handleSaveChanges} disabled={isSaving || !selectedDoctorId}>
            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Guardando...</> : 'Guardar Cambios y Notificar'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

    