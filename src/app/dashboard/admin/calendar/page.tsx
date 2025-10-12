
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, getDocs, Timestamp, query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { getUserCalendarEvents } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { addDoc } from 'firebase/firestore';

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
  
  // Función para obtener eventos de Google Calendar
  const fetchGoogleEvents = useCallback(async (date: Date) => {
      setLoading(true);
      const timeMin = startOfMonth(date).toISOString();
      const timeMax = endOfMonth(date).toISOString();
      
      const googleEventsResult = await getUserCalendarEvents({ timeMin, timeMax });
      
      const newGoogleEvents: CalendarEvent[] = [];
      if (googleEventsResult.success && googleEventsResult.events) {
          googleEventsResult.events.forEach((gEvent: any) => {
              if (gEvent.start?.dateTime && gEvent.end?.dateTime) {
                  newGoogleEvents.push({
                      title: `(G) ${gEvent.summary}`,
                      start: new Date(gEvent.start.dateTime),
                      end: new Date(gEvent.end.dateTime),
                      resource: { ...gEvent, type: 'google', summary: gEvent.summary },
                  });
              }
          });
      } else {
          console.warn("No se pudieron cargar los eventos de Google Calendar:", googleEventsResult.error);
      }
      setGoogleEvents(newGoogleEvents);
      setLoading(false);
  }, []);

  // useEffect para la carga inicial y la suscripción a Firestore
  useEffect(() => {
    setLoading(true);
    let unsubscribeFirestore: (() => void) | undefined;
    
    const fetchInitialData = async () => {
        // 1. Cargar Google Events del mes actual
        await fetchGoogleEvents(new Date());

        // 2. Suscribirse a Firestore
        try {
            const profilesMap = await getProfilesMap();
            const q = query(collection(db, 'appointments'));
            unsubscribeFirestore = onSnapshot(q, (appointmentSnapshot) => {
                const appointmentEvents: CalendarEvent[] = [];
                appointmentSnapshot.forEach(doc => {
                    const apt = doc.data() as FirestoreAppointment;
                    apt.id = doc.id;
                    if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                        console.warn(`Cita de Firestore con ID ${apt.id} omitida por fecha inválida.`);
                        return;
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
                });
                setFirestoreEvents(appointmentEvents);
                setError(null);
            }, (err) => {
                const firestoreError = "Error al cargar citas de Firestore: " + (err.message || "Fallo en la conexión.");
                setError(firestoreError);
                toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
            });
        } catch (err) {
            const profileError = "Error crítico al cargar perfiles de usuario. No se puede continuar.";
            setError(profileError);
            toast({ variant: "destructive", title: "Error de Datos", description: profileError });
        } finally {
            setLoading(false);
        }
    };

    fetchInitialData();

    return () => {
      if (unsubscribeFirestore) {
        unsubscribeFirestore();
      }
    };
  }, [toast, fetchGoogleEvents]);

  // Manejador para la navegación en el calendario
  const handleNavigate = useCallback((newDate: Date) => {
      fetchGoogleEvents(newDate);
  }, [fetchGoogleEvents]);

  // Combinar los eventos de ambas fuentes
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

  if (error) return (
    <div className="p-8 text-center text-destructive bg-red-50 border border-destructive/20 rounded-lg">
        <FileWarning className="mx-auto h-12 w-12 text-destructive" />
        <h3 className="font-bold text-lg mt-4">Error al Cargar el Calendario</h3>
        <p className="text-sm mt-2 whitespace-pre-wrap">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">Recargar Página</Button>
    </div>
  );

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
          defaultDate={new Date()}
        />
      </div>
      {selectedEvent && <AppointmentDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}

    