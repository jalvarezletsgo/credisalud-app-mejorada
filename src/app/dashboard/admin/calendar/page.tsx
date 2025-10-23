
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, query, Timestamp, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2 } from 'lucide-react';

const locales = { 'es': es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 1 }), getDay, locales });

export interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { type: 'firestore' };
}

const getStatusColor = (status: string | undefined) => {
  if (!status) return '#6b7280'; // gris por defecto
  switch (status) {
    case 'confirmada': return '#10b981'; // verde
    case 'pre_completada': return '#f59e0b'; // ambar (nuevo estado)
    case 'completada': return '#8b5cf6'; // morado
    case 'cancelada': return '#ef4444'; // rojo
    case 'inasistencia_confirmada': return '#7f1d1d'; // rojo oscuro
    case 'clinic_payment_pending': return '#f97316'; // naranja
    default: return '#3b82f6'; // azul para 'programada'
  }
};

export default function GlobalCalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const router = useRouter();
  
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, 'appointments'));

    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
        let processingErrorOccurred = false;
        
        const profilesMap = new Map<string, UserProfile>();
        try {
            const profilesSnapshot = await getDocs(collection(db, 'profiles'));
            profilesSnapshot.forEach(doc => {
                profilesMap.set(doc.id, { id: doc.id, ...doc.data() } as UserProfile);
            });
        } catch (profileError) {
            console.error("Error crítico: no se pudieron cargar los perfiles de usuario.", profileError);
            setError("No se pudieron cargar los perfiles de usuario, los nombres pueden no aparecer.");
        }

        const appointmentEvents = appointmentSnapshot.docs.map((doc): CalendarEvent | null => {
            const apt = doc.data() as FirestoreAppointment;
            
            if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                console.warn(`Cita con ID ${doc.id} omitida por fecha inválida o ausente.`);
                processingErrorOccurred = true;
                return null;
            }

            const startDate = apt.appointmentDate.toDate();
            if (!isValid(startDate)) {
                console.warn(`Cita con ID ${doc.id} omitida por conversión de fecha inválida.`);
                processingErrorOccurred = true;
                return null;
            }

            let patientName = apt.patientName || '';
            if ((!patientName || patientName === 'Paciente Sin Nombre') && apt.patientUid) {
                const profile = profilesMap.get(apt.patientUid);
                if (profile) {
                    patientName = `${profile.nombre || ''} ${profile.apellido || ''}`.trim();
                }
            }

            if (!patientName) patientName = 'Cita sin nombre';

            return {
                title: patientName,
                start: startDate,
                end: new Date(startDate.getTime() + 45 * 60000), // Duración de 45 min
                resource: { ...apt, id: doc.id, patientName: patientName, type: 'firestore' },
            };
        }).filter((event): event is CalendarEvent => event !== null);
        
        setEvents(appointmentEvents);
        
        if (processingErrorOccurred) {
            setError("Algunas citas no se pudieron cargar debido a datos de fecha incorrectos. Revisa la consola para más detalles.");
        } else {
            setError(null);
        }
        setLoading(false);
    }, (err) => {
        const firestoreError = "No se pudieron cargar las citas: " + (err.message || "Fallo en la conexión.");
        setError(firestoreError);
        toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);
  
  const handleNavigate = useCallback((newDate: Date) => {
      setDate(newDate);
  }, []);
  
  const filteredEvents = useMemo(() => {
    if (!searchTerm) return events;
    return events.filter(event => 
      String(event.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [events, searchTerm]);

  // CAMBIO CLAVE: Ya no abre un panel, navega a la página de expediente
  const handleSelectEvent = (event: CalendarEvent) => {
    router.push(`/dashboard/admin/appointments/${event.resource.id}`);
  };

  const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date; action: 'select' | 'click' | 'doubleClick' }) => {
    if (slotInfo.action === 'click' || slotInfo.action === 'select') {
        const formattedDate = format(slotInfo.start, 'yyyy-MM-dd');
        router.push(`/dashboard/admin/appointments/day/${formattedDate}`);
    }
  }, [router]);


  const eventStyleGetter = (event: CalendarEvent) => {
    const status = event.resource.status;
    return { style: { backgroundColor: getStatusColor(status), borderColor: 'transparent' } };
  };

  return (
    <div className="p-4 md:p-8 bg-white rounded-lg shadow-md h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-3"><CalendarCheck2 /> Calendario Global</h1>
            <p className="text-muted-foreground">Visualiza y gestiona todas las citas de CrediSalud.</p>
        </div>
        <div className="relative">
             {(loading) && <HeartPulse className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground animate-pulse" />}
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
          onSelectSlot={handleSelectSlot}
          selectable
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
    </div>
  );
}
