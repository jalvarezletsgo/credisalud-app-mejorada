'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { getUserCalendarEvents } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { Search, HeartPulse } from 'lucide-react';

const locales = { 'es': es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1 }), getDay, locales });

interface CalendarEvent extends BigCalendarEvent {
    resource: (FirestoreAppointment & { patientName: string; type: 'firestore' }) | { type: 'google', summary: string, [key: string]: any };
}

const getStatusColor = (status: string | undefined, type: 'firestore' | 'google') => {
  if (type === 'google') return '#3b82f6'; // Azul para eventos de Google
  if (!status) return '#6b7280'; // Gris por defecto
  switch (status) {
    case 'confirmada': return '#10b981'; // Verde
    case 'clinic_payment_pending': return '#f97316'; // Naranja
    case 'cancelada': return '#ef4444'; // Rojo
    case 'completada': return '#8b5cf6'; // Púrpura
    default: return '#6b7280'; // Gris
  }
};

async function getProfilesMap(): Promise<Map<string, UserProfile>> {
  const profilesCol = collection(db, 'profiles');
  const profilesSnapshot = await getDocs(profilesCol);
  const profilesMap = new Map<string, UserProfile>();
  profilesSnapshot.forEach(doc => {
    profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
  });
  return profilesMap;
}

export default function GlobalCalendarPage() {
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    setError(null);
    
    // Función para obtener todos los eventos
    const fetchAllEvents = async () => {
      try {
        // Obtenemos los perfiles una sola vez
        const profilesMap = await getProfilesMap();
        
        // Obtenemos los eventos de Google Calendar
        const googleEventsResult = await getUserCalendarEvents();
        const googleCalendarEvents: CalendarEvent[] = [];
        if (googleEventsResult.success && googleEventsResult.events) {
            googleEventsResult.events.forEach((gEvent: any) => {
                if (gEvent.start?.dateTime && gEvent.end?.dateTime) {
                    googleCalendarEvents.push({
                        title: `(G) ${gEvent.summary}`,
                        start: new Date(gEvent.start.dateTime),
                        end: new Date(gEvent.end.dateTime),
                        resource: { ...gEvent, type: 'google', summary: gEvent.summary },
                    });
                }
            });
        } else if (!googleEventsResult.success) {
            console.warn("No se pudieron cargar los eventos de Google Calendar:", googleEventsResult.error);
            toast({
                variant: "destructive",
                title: "Error con Google Calendar",
                description: "No se pudo sincronizar con el calendario principal. " + googleEventsResult.error,
            });
        }

        // Creamos la suscripción a Firestore
        const q = collection(db, 'appointments');
        const unsubscribeFirestore = onSnapshot(q, (appointmentSnapshot) => {
          const appointmentEvents: CalendarEvent[] = [];
          for (const doc of appointmentSnapshot.docs) {
            const apt = doc.data() as FirestoreAppointment;
            apt.id = doc.id;
            
            if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
              console.warn(`Cita de Firestore con ID ${apt.id} omitida por fecha inválida.`);
              continue;
            }
            const aptDate = apt.appointmentDate.toDate();

            const patientProfile = profilesMap.get(apt.patientUid);
            const patientName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : 'Paciente Desconocido';
            
            appointmentEvents.push({
              title: patientName || 'Cita sin nombre',
              start: aptDate,
              end: new Date(aptDate.getTime() + 45 * 60000), 
              resource: { ...apt, patientName: patientName, type: 'firestore' },
            });
          }
          
          // Combinamos los eventos de Firestore con los de Google Calendar
          setAllEvents([...appointmentEvents, ...googleCalendarEvents]);
          setLoading(false);
          setError(null);

        }, (err) => {
          const errorMessage = err instanceof Error ? err.message : "Fallo en la conexión a la base de datos.";
          setError("Error al cargar citas de Firestore: " + errorMessage);
          toast({
            variant: "destructive",
            title: "Error de Suscripción",
            description: errorMessage,
          });
          setLoading(false);
        });

        return unsubscribeFirestore;

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Ocurrió un error desconocido.";
        setError("No se pudieron cargar las citas. " + errorMessage);
        toast({
          variant: "destructive",
          title: "Error Crítico al Cargar Citas",
          description: "No se pudieron procesar las citas. " + errorMessage,
        });
        setLoading(false);
        return () => {}; // Devuelve una función vacía si hay un error inicial
      }
    };

    const unsubscribe = fetchAllEvents();

    return () => {
        // `unsubscribe` es una promesa que resuelve en la función de desuscripción
        unsubscribe.then(unsubFunc => {
            if (unsubFunc) {
                unsubFunc();
            }
        });
    };
  }, []);

  const filteredEvents = useMemo(() => {
    if (!searchTerm) return allEvents;
    return allEvents.filter(event => (event.title || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allEvents, searchTerm]);

  const handleSelectEvent = (event: CalendarEvent) => {
    if (event.resource.type === 'firestore' && event.resource.id) {
      router.push(`/dashboard/admin/appointments/${event.resource.id}`);
    } else {
      toast({
        title: "Evento de Google Calendar",
        description: event.resource.summary || "Este es un evento sincronizado desde Google y no se puede gestionar aquí.",
      });
    }
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const status = (event.resource as any)?.status;
    const type = event.resource.type;
    return { style: { backgroundColor: getStatusColor(status, type), borderColor: 'transparent' } };
  };

  if (loading) return (
    <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
      <HeartPulse className="h-10 w-10 animate-pulse text-primary" />
      <p className="text-muted-foreground ml-4">Cargando calendario y citas...</p>
    </div>
  );
  
  if (error) return (
    <div className="p-8 text-center text-red-500 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="font-bold text-lg">No se pudieron cargar las citas</h3>
        <p className="text-sm mt-2">{error}</p>
        <p className="text-xs mt-4 text-gray-500">Verifica la consola de desarrollador para más detalles. Puede ser un problema con los datos o la conexión a Google Calendar.</p>
    </div>
  );

  return (
    <div className="p-4 md:p-8 bg-white rounded-lg shadow-md h-full flex flex-col">
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Buscar por nombre de paciente..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-sm pl-10"
        />
      </div>

      <div className="flex-grow" style={{ minHeight: '80vh' }}>
        <Calendar
          localizer={localizer}
          events={filteredEvents}
          onSelectEvent={handleSelectEvent}
          startAccessor="start"
          endAccessor="end"
          culture="es"
          messages={{ allDay: "Todo el día", previous: "Anterior", next: "Siguiente", today: "Hoy", month: "Mes", week: "Semana", day: "Día", agenda: "Agenda" }}
          eventPropGetter={eventStyleGetter}
          defaultView={Views.MONTH}
          defaultDate={new Date()}
          onNavigate={() => {}}
          onView={() => {}}
        />
      </div>
    </div>
  );
}
