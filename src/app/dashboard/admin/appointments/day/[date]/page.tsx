
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment, UserProfile } from '@/types';
import { format, parseISO, startOfDay, endOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, User, Phone, Clock, MapPin, Tag, Edit, Trash2, FileText, ChevronLeft } from 'lucide-react';

interface AppointmentWithPatient extends Appointment {
  patientProfile?: UserProfile;
}

const getProfilesMap = async (): Promise<Map<string, UserProfile>> => {
  const profilesSnapshot = await getDocs(collection(db, 'profiles'));
  const map = new Map<string, UserProfile>();
  profilesSnapshot.forEach(doc => map.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile));
  return map;
};

const AppointmentDayCard = ({ appointment }: { appointment: AppointmentWithPatient }) => {
  const router = useRouter();
  const date = (appointment.appointmentDate as Timestamp)?.toDate();
  
  if (!date) return null;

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
                <Button size="sm">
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
  const dateString = params.date as string;

  const selectedDate = parseISO(dateString);
  const formattedDate = format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es });

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!dateString) return;
      try {
        setLoading(true);
        const dayStart = startOfDay(selectedDate);
        const dayEnd = endOfDay(selectedDate);

        const q = query(
          collection(db, 'appointments'),
          where('appointmentDate', '>=', Timestamp.fromDate(dayStart)),
          where('appointmentDate', '<=', Timestamp.fromDate(dayEnd)),
          orderBy('appointmentDate', 'asc')
        );

        const [appointmentSnapshot, profilesMap] = await Promise.all([getDocs(q), getProfilesMap()]);

        const appointmentsData: AppointmentWithPatient[] = appointmentSnapshot.docs.map(doc => {
          const appData = doc.data() as Appointment;
          const patientProfile = profilesMap.get(appData.patientUid);
          return {
            ...appData,
            id: doc.id,
            patientProfile: patientProfile
          };
        });

        setAppointments(appointmentsData);
      } catch (err) {
        console.error("Error fetching day's appointments:", err);
        setError('No se pudieron cargar las citas para este día.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [dateString, selectedDate]);

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" onClick={() => router.back()} className="mr-4">
            <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
            <h1 className="text-3xl font-bold">Citas del Día</h1>
            <p className="text-muted-foreground capitalize">{formattedDate}</p>
        </div>
      </div>
      
      {loading && <p>Cargando citas...</p>}
      {error && <p className="text-destructive">{error}</p>}

      {!loading && !error && (
        appointments.length > 0 ? (
          <div className="space-y-6">
            {appointments.map(app => (
              <AppointmentDayCard key={app.id} appointment={app} />
            ))}
          </div>
        ) : (
          <p>No hay citas programadas para este día.</p>
        )
      )}
    </div>
  );
}
