'use client'

import { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/es';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useFirebase } from '@/app/providers';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

moment.locale('es');

const localizer = momentLocalizer(moment);

interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource?: any;
}

interface Appointment {
  id: string;
  appointmentDate: Timestamp;
  doctorName: string;
  patientName: string;
  patientLastName: string;
  selectedSpecialty: string;
  status: string;
}

export default function GlobalCalendarPage() {
  // CORRECCIÓN: Se usa `firestore` en lugar de `db` para alinear con el proveedor.
  const { firestore } = useFirebase(); 
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // CORRECCIÓN: Se comprueba la existencia de `firestore`
    if (!firestore) return;

    const fetchAppointments = async () => {
      setLoading(true);
      try {
        // CORRECCIÓN: Se usa `firestore` para obtener la colección
        const appointmentsCollection = collection(firestore, 'appointments');
        const querySnapshot = await getDocs(appointmentsCollection);
        
        const appointmentsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<Appointment, 'id'>),
        }));

        const calendarEvents: CalendarEvent[] = appointmentsData.map(app => {
          const startDate = app.appointmentDate.toDate();
          const endDate = moment(startDate).add(1, 'hour').toDate();
          return {
            title: `${app.patientName} ${app.patientLastName} - ${app.selectedSpecialty}`,
            start: startDate,
            end: endDate,
            resource: app,
          };
        });

        setEvents(calendarEvents);
        setError(null);
      } catch (err) {
        console.error("Error fetching appointments: ", err);
        setError('No se pudieron cargar las citas.');
      }
      setLoading(false);
    };

    fetchAppointments();
  }, [firestore]); // CORRECCIÓN: El dependency array ahora es `firestore`

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">Calendario Global</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Citas Programadas</CardTitle>
        </CardHeader>
        <CardContent style={{ height: '70vh' }}>
          {loading ? (
            <p>Cargando calendario...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : (
            <Calendar
              localizer={localizer}
              events={events}
              startAccessor="start"
              endAccessor="end"
              messages={{
                next: "Siguiente",
                previous: "Anterior",
                today: "Hoy",
                month: "Mes",
                week: "Semana",
                day: "Día",
                agenda: "Agenda",
              }}
              views={['month', 'week', 'day', 'agenda']}
              defaultView="month"
              selectable
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
