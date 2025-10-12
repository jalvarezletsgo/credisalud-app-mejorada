
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, getDocs, Timestamp, query, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { getUserCalendarEvents } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

const AppointmentDetailPanel = ({ event, onClose }: { event: CalendarEvent | null, onClose: () => void }) => {
    const router = useRouter();

    if (!event || event.resource.type !== 'firestore') {
        return null;
    }

    const { resource } = event;

    const handleCreateProposal = async () => {
        if (resource.type !== 'firestore') return;
        try {
            const newProposalRef = await addDoc(collection(db, "proposals"), {
                appointmentId: resource.id,
                patientName: resource.patientName,
                doctorName: resource.doctorName,
                specialty: resource.specialty,
                status: 'draft',
                createdAt: Timestamp.now(),
            });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            console.error("Error al crear la propuesta:", error);
            // Idealmente, mostrar un toast de error aquí
        }
    };

    return (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex flex-col">
            <h2 className="text-2xl font-bold mb-4">Detalles de la Cita</h2>
            <div className="flex-grow space-y-4">
                <p><strong>Paciente:</strong> {resource.patientName}</p>
                <p><strong>Doctor:</strong> {resource.doctorName}</p>
                <p><strong>Especialidad:</strong> {resource.specialty}</p>
                <p><strong>Estado:</strong> {resource.status}</p>
                 <p><strong>Fecha:</strong> {event.start ? format(event.start, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p>
            </div>
            <div className="flex-shrink-0 space-y-2">
                 <Button className="w-full" onClick={handleCreateProposal}>
                    Agregar Presupuesto
                </Button>
                <Button variant="outline" className="w-full" onClick={onClose}>Cerrar</Button>
            </div>
        </div>
    );
};

export default function GlobalCalendarPage() {
  const [firestoreEvents, setFirestoreEvents] = useState<CalendarEvent[]>([]);
  const [googleEvents, setGoogleEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const { toast } = useToast();
  
  const [date, setDate] = useState(new Date());

  const fetchGoogleEvents = useCallback(async (targetDate: Date) => {
      setLoading(true);
      setError(null);
      const timeMin = startOfMonth(targetDate).toISOString();
      const timeMax = endOfMonth(targetDate).toISOString();
      
      try {
        const googleEventsResult = await getUserCalendarEvents({ timeMin, timeMax });
      
        if (googleEventsResult.success && googleEventsResult.events) {
            const newGoogleEvents = googleEventsResult.events.map((gEvent: any) => {
                const start = gEvent.start?.dateTime ? new Date(gEvent.start.dateTime) : gEvent.start?.date ? new Date(gEvent.start.date) : null;
                const end = gEvent.end?.dateTime ? new Date(gEvent.end.dateTime) : gEvent.end?.date ? new Date(gEvent.end.date) : null;

                if (!start || !end) return null; // Defensive check for invalid events

                return {
                    title: `(G) ${gEvent.summary || 'Sin Título'}`,
                    start,
                    end,
                    resource: { ...gEvent, type: 'google', summary: gEvent.summary || 'Sin Título' },
                };
            }).filter((e): e is CalendarEvent => e !== null);
            setGoogleEvents(newGoogleEvents);
        } else {
            console.warn("No se pudieron cargar los eventos de Google Calendar:", googleEventsResult.error);
            setError(`Advertencia: ${googleEventsResult.error}`);
        }
      } catch (err: any) {
         console.error("Error crítico al llamar a getUserCalendarEvents", err);
         setError(`Error de red o servidor al obtener eventos de Google: ${err.message}`);
      } finally {
        setLoading(false);
      }
  }, []);

  useEffect(() => {
    fetchGoogleEvents(date);
  }, [date, fetchGoogleEvents]);

  useEffect(() => {
    setLoading(true);
    
    const fetchFirestoreData = async () => {
        try {
            const profilesMap = await getProfilesMap();
            const q = query(collection(db, 'appointments'));
            
            const unsubscribeFirestore = onSnapshot(q, (snapshot) => {
                const appointmentEvents: CalendarEvent[] = snapshot.docs.map(doc => {
                    const apt = doc.data() as FirestoreAppointment;
                    apt.id = doc.id;
                    
                    if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                        console.warn(`Cita de Firestore con ID ${apt.id} omitida por fecha inválida.`);
                        return null;
                    }
                    const aptDate = apt.appointmentDate.toDate();
                    const patientProfile = profilesMap.get(apt.patientUid);
                    const patientName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : 'Paciente Desconocido';
                    
                    return {
                        title: patientName || 'Cita sin nombre',
                        start: aptDate,
                        end: new Date(aptDate.getTime() + 45 * 60000), 
                        resource: { ...apt, patientName: patientName, type: 'firestore' },
                    };
                }).filter((event): event is CalendarEvent => event !== null);

                setFirestoreEvents(appointmentEvents);
                setError(null);
                setLoading(false);
            }, (err) => {
                const firestoreError = "Error al cargar citas de Firestore: " + (err.message || "Fallo en la conexión.");
                setError(firestoreError);
                toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
                setLoading(false);
            });
            
            return () => {
                unsubscribeFirestore();
            };

        } catch (err: any) {
            const profileError = `Error crítico al cargar perfiles de usuario: ${err.message}. No se puede continuar.`;
            setError(profileError);
            toast({ variant: "destructive", title: "Error de Datos", description: profileError });
            setLoading(false);
        }
    };

    const cleanup = fetchFirestoreData();
    
    return () => {
        cleanup.then(unsub => {
            if (unsub) unsub();
        });
    };
}, [toast]);

  const handleNavigate = useCallback((newDate: Date) => {
      setDate(newDate);
  }, []);

  const allEvents = useMemo(() => [...firestoreEvents, ...googleEvents], [firestoreEvents, googleEvents]);
  
  const filteredEvents = useMemo(() => {
    if (!searchTerm) return allEvents;
    return allEvents.filter(event => (event.title || '').toLowerCase().includes(searchTerm.toLowerCase()));
  }, [allEvents, searchTerm]);

  const handleSelectEvent = (event: CalendarEvent) => {
    if (event.resource.type === 'firestore') {
      setSelectedEvent(event);
    } else {
      toast({
        title: "Evento de Google Calendar",
        description: event.resource.summary || "Este es un evento sincronizado desde Google y no tiene acciones disponibles aquí.",
      });
    }
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    const status = (event.resource as any)?.status;
    const type = event.resource.type;
    return { style: { backgroundColor: getStatusColor(status, type), borderColor: 'transparent' } };
  };

  return (
    <div className="p-4 md:p-8 bg-white rounded-lg shadow-md h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><CalendarCheck2 /> Calendario Global</h1>
            <p className="text-muted-foreground">Visualiza y gestiona todas las citas y eventos.</p>
        </div>
        <div className="relative">
             {loading && <HeartPulse className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground animate-pulse" />}
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
            type="search"
            placeholder="Buscar por nombre de paciente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-sm pl-10"
            />
        </div>
      </header>

      {error && (
        <div className="mb-4 p-4 text-center text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            <FileWarning className="mx-auto h-8 w-8 text-amber-500" />
            <h3 className="font-bold text-md mt-2">Advertencia de Carga</h3>
            <p className="text-sm mt-1 whitespace-pre-wrap">{error}</p>
        </div>
      )}

      <div className="flex-grow" style={{ minHeight: '80vh' }}>
        <Calendar
          localizer={localizer}
          events={filteredEvents}
          onSelectEvent={handleSelectEvent}
          onNavigate={handleNavigate}
          startAccessor="start"
          endAccessor="end"
          culture="es"
          messages={{ allDay: "Todo el día", previous: "Anterior", next: "Siguiente", today: "Hoy", month: "Mes", week: "Semana", day: "Día", agenda: "Agenda" }}
          eventPropGetter={eventStyleGetter}
          defaultView={Views.MONTH}
          date={date}
        />
      </div>
      {selectedEvent && <AppointmentDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}
