'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile } from '@/types';
import { format, parseISO, startOfDay, endOfDay, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, User, Phone, Clock, MapPin, Tag, Edit, Trash2, FileText, ChevronLeft, HeartPulse } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";


interface AppointmentWithPatient extends Appointment {
  patientProfile?: UserProfile;
}

// Función pura para obtener el mapa de perfiles
const getProfilesMap = async (): Promise<Map<string, UserProfile>> => {
  const profilesSnapshot = await getDocs(collection(db, 'profiles'));
  const map = new Map<string, UserProfile>();
  profilesSnapshot.forEach(doc => map.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile));
  return map;
};

const AppointmentDayCard = ({ appointment }: { appointment: AppointmentWithPatient }) => {
  const router = useRouter();
  // Defensa contra Timestamps inválidos
  const date = (appointment.appointmentDate instanceof Timestamp) ? appointment.appointmentDate.toDate() : null;
  
  if (!date || !isValid(date)) return null;

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="text-blue-600">{appointment.specialty}</CardTitle>
        <p className="text-sm text-muted-foreground">Doctor(a): {appointment.doctorName}</p>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Columna de Paciente */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg border-b pb-2">Información del Paciente</h3>
          <p className="flex items-center"><User className="w-4 h-4 mr-2" /> {appointment.patientName}</p>
          <p className="flex items-center"><Phone className="w-4 h-4 mr-2" /> {appointment.patientPhone || 'No disponible'}</p>
        </div>

        {/* Columna de Cita */}
        <div className="space-y-2">
          <h3 className="font-semibold text-lg border-b pb-2">Detalles de la Cita</h3>
          <p className="flex items-center"><Clock className="w-4 h-4 mr-2" /> {format(date, 'h:mm a', { locale: es })}</p>
          <p className="flex items-center"><MapPin className="w-4 h-4 mr-2" /> {appointment.selectedCity}</p>
          <p className="flex items-center capitalize"><Tag className="w-4 h-4 mr-2" /> {appointment.status}</p>
        </div>

        {/* Columna de Acciones */}
        <div className="space-y-2 md:text-right">
            <h3 className="font-semibold text-lg border-b pb-2">Acciones</h3>
            <div className="flex flex-col items-stretch space-y-2">
                <Button size="sm" onClick={() => router.push(`/dashboard/admin/proposals/new?appointmentId=${appointment.id}`)}>
                    <FileText className="w-4 h-4 mr-2" /> Enviar Presupuesto
                </Button>
                <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" /> Editar Cita
                </Button>
                <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" /> Anular
                </Button>
            </div>
        </div>
      </CardContent>
    </Card>
  );
};


export default function DayAppointmentsPage() {
  const [appointments, setAppointments] = useState<AppointmentWithPatient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const dateString = params.date as string;
  
  // Usamos useMemo para evitar que estas variables se recalculen en cada render
  const selectedDate = useMemo(() => dateString ? parseISO(dateString) : null, [dateString]);
  const formattedDate = useMemo(() => selectedDate ? format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }) : '', [selectedDate]);

  const fetchAppointments = useCallback(async () => {
    if (!selectedDate) return;
    
    setLoading(true);
    setError(null);

    try {
      const dayStart = startOfDay(selectedDate);
      const dayEnd = endOfDay(selectedDate);

      const q = query(
        collection(db, 'appointments'),
        where('appointmentDate', '>=', Timestamp.fromDate(dayStart)),
        where('appointmentDate', '<=', Timestamp.fromDate(dayEnd)),
        orderBy('appointmentDate', 'asc')
      );

      // Obtenemos citas y perfiles en paralelo para más eficiencia
      const [appointmentSnapshot, profilesMap] = await Promise.all([
          getDocs(q), 
          getProfilesMap()
      ]);

      const appointmentsData: AppointmentWithPatient[] = appointmentSnapshot.docs
        .map(doc => {
          const appData = doc.data() as Appointment;
          
          // Defensa contra datos corruptos
          if (!appData.appointmentDate || !(appData.appointmentDate instanceof Timestamp)) {
            console.warn(`Cita ${doc.id} omitida por fecha inválida.`);
            return null;
          }

          const patientProfile = profilesMap.get(appData.patientUid);
          return {
            ...appData,
            id: doc.id,
            patientProfile: patientProfile
          };
        })
        .filter((app): app is AppointmentWithPatient => app !== null); // Filtramos los nulos

      setAppointments(appointmentsData);
    } catch (err: any) {
      console.error("Error fetching day's appointments:", err);
      const errorMessage = 'No se pudieron cargar las citas para este día.';
      setError(errorMessage);
      toast({
        variant: "destructive",
        title: "Error de Carga",
        description: err.message || errorMessage,
      })
    } finally {
      setLoading(false);
    }
  }, [selectedDate, toast]); // Dependencias estables

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]); // useEffect depende de la función memoizada

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" onClick={() => router.push('/dashboard/admin/calendar')} className="mr-4">
            <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
            <h1 className="text-3xl font-bold">Citas del Día</h1>
            <p className="text-muted-foreground capitalize">{formattedDate}</p>
        </div>
      </div>
      
      {loading && (
        <div className="flex flex-col items-center justify-center text-center p-12 border rounded-lg bg-card">
            <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
            <p className="text-muted-foreground mt-4">Cargando citas...</p>
        </div>
      )}
      
      {error && <p className="text-destructive text-center p-8">{error}</p>}

      {!loading && !error && (
        appointments.length > 0 ? (
          <div className="space-y-6">
            {appointments.map(app => (
              <AppointmentDayCard key={app.id} appointment={app} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground p-8">No hay citas programadas para este día.</p>
        )
      )}
    </div>
  );
}
