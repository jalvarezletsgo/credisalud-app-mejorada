
'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, isValid } from 'date-fns';
import { es } from 'date-fns/locale';
import { collection, onSnapshot, getDocs, Timestamp, query, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';
import { getUserCalendarEvents } from '../user-management/actions';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Search, HeartPulse, FileWarning, CalendarCheck2, Pencil, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";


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
    const { toast } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [editableResource, setEditableResource] = useState(event?.resource);

    useEffect(() => {
        setEditableResource(event?.resource);
        setIsEditing(false); // Siempre resetea a no-edición cuando el evento cambia
    }, [event]);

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
            toast({ title: "Propuesta creada", description: "Redirigiendo a la página de edición..." });
            router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
        } catch (error) {
            console.error("Error al crear la propuesta:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo crear la propuesta." });
        }
    };
    
    const handleUpdateAppointment = async () => {
        if (!editableResource || editableResource.type !== 'firestore' || !editableResource.id) return;

        const appointmentRef = doc(db, 'appointments', editableResource.id);
        try {
            await updateDoc(appointmentRef, {
                patientName: (editableResource as any).patientName,
                doctorName: editableResource.doctorName,
                specialty: editableResource.specialty
            });
            toast({ title: "Cita Actualizada", description: "Los detalles de la cita se han guardado." });
            setIsEditing(false);
            onClose(); // Cierra el panel, la actualización en tiempo real hará el resto.
        } catch (error) {
            console.error("Error al actualizar la cita:", error);
            toast({ variant: 'destructive', title: "Error", description: "No se pudo actualizar la cita." });
        }
    };

    const handleDeleteAppointment = async () => {
        if (resource.type !== 'firestore' || !resource.id) return;
        
        try {
            await deleteDoc(doc(db, 'appointments', resource.id));
            toast({
                title: "Cita Eliminada",
                description: "La cita ha sido eliminada permanentemente.",
            });
            onClose(); // Cierra el panel, la actualización en tiempo real hará el resto.
        } catch (error) {
            console.error("Error al eliminar la cita:", error);
            toast({
                variant: 'destructive',
                title: "Error",
                description: "No se pudo eliminar la cita."
            });
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditableResource(prev => {
            if (!prev) return prev;
            return { ...prev, [name]: value };
        });
    };

    return (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-xl z-50 p-6 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">Detalles de la Cita</h2>
                {!isEditing ? (
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        Editar
                    </Button>
                ) : (
                     <Button variant="default" size="sm" onClick={handleUpdateAppointment}>
                        <Save className="h-4 w-4 mr-2" />
                        Guardar Cambios
                    </Button>
                )}
            </div>

            <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                <div className="space-y-1">
                    <Label htmlFor="patientName">Paciente</Label>
                    {isEditing ? (
                        <Input id="patientName" name="patientName" value={(editableResource as any)?.patientName || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{resource.patientName}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <Label htmlFor="doctorName">Doctor</Label>
                    {isEditing ? (
                        <Input id="doctorName" name="doctorName" value={editableResource?.doctorName || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{resource.doctorName}</p>
                    )}
                </div>
                <div className="space-y-1">
                    <Label htmlFor="specialty">Especialidad</Label>
                     {isEditing ? (
                        <Input id="specialty" name="specialty" value={editableResource?.specialty || ''} onChange={handleInputChange} />
                    ) : (
                        <p className="text-muted-foreground">{resource.specialty || 'No especificada'}</p>
                    )}
                </div>
                 <div className="space-y-1">
                    <Label>Estado</Label>
                    <p className="text-muted-foreground">{resource.status}</p>
                </div>
                <div className="space-y-1">
                    <Label>Fecha</Label>
                    <p className="text-muted-foreground">{event.start ? format(event.start, "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p>
                </div>
            </div>

            <div className="flex-shrink-0 space-y-2 mt-6 border-t pt-6">
                 <Button className="w-full" onClick={handleCreateProposal} disabled={isEditing}>
                    Agregar Presupuesto
                </Button>
                <Button variant="outline" className="w-full" onClick={() => { setIsEditing(false); onClose(); }}>
                    {isEditing ? 'Cancelar Edición' : 'Cerrar'}
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                         <Button variant="destructive" className="w-full" disabled={isEditing}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar Cita
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción es permanente y no se puede deshacer. La cita se eliminará
                                de la base de datos para siempre.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteAppointment} className="bg-destructive hover:bg-destructive/90">
                                Sí, eliminar cita
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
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
  const router = useRouter();
  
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

                if (!start || !end || !isValid(start) || !isValid(end)) {
                    console.warn(`Evento de Google omitido por fecha inválida: ${gEvent.summary}`);
                    return null;
                }

                return {
                    title: `(G) ${gEvent.summary || 'Sin Título'}`,
                    start,
                    end,
                    resource: { ...gEvent, type: 'google', summary: gEvent.summary || 'Sin Título' },
                };
            }).filter(Boolean) as CalendarEvent[];
            setGoogleEvents(newGoogleEvents);
        } else {
            console.warn("No se pudieron cargar los eventos de Google Calendar:", googleEventsResult.error);
            toast({
                title: "Advertencia de Google Calendar",
                description: googleEventsResult.error,
                variant: 'destructive',
            })
        }
      } catch (err: any) {
         console.error("Error crítico al llamar a getUserCalendarEvents", err);
         setError(`Error de red o servidor al obtener eventos de Google: ${err.message}`);
      } finally {
        setLoading(false);
      }
  }, [toast]);

  // Hook para la suscripción a Firestore
  useEffect(() => {
    setLoading(true);
    let profilesMap: Map<string, UserProfile>;

    const setupSubscription = async () => {
        try {
            profilesMap = await getProfilesMap();
        } catch (err: any) {
            const profileError = `Error crítico al cargar perfiles: ${err.message}. No se pueden mostrar las citas.`;
            setError(profileError);
            toast({ variant: "destructive", title: "Error de Datos Fundamentales", description: profileError });
            setLoading(false);
            return () => {}; // Retorna una función vacía si falla
        }

        const q = query(collection(db, 'appointments'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const appointmentEvents = snapshot.docs.map(doc => {
                const apt = doc.data() as FirestoreAppointment;
                apt.id = doc.id;
                
                if (!apt.appointmentDate || !(apt.appointmentDate instanceof Timestamp)) {
                    console.warn(`Cita de Firestore con ID ${apt.id} omitida por fecha inválida.`);
                    return null;
                }
                const aptDate = apt.appointmentDate.toDate();
                
                if (!isValid(aptDate)) {
                    console.warn(`Cita de Firestore con ID ${apt.id} omitida por conversión de fecha inválida.`);
                    return null;
                }
                
                const patientProfile = profilesMap.get(apt.patientUid);
                const patientName = apt.patientName || (patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : 'Paciente Desconocido');
                
                return {
                    title: patientName || 'Cita sin nombre',
                    start: aptDate,
                    end: new Date(aptDate.getTime() + 45 * 60000), 
                    resource: { ...apt, patientName: patientName, type: 'firestore' },
                };
            }).filter(Boolean) as CalendarEvent[];

            setFirestoreEvents(appointmentEvents);
            setError(null); // Limpia errores previos si la carga es exitosa
            setLoading(false);
        }, (err) => {
            const firestoreError = "No se pudieron cargar las citas: " + (err.message || "Fallo en la conexión.");
            setError(firestoreError);
            toast({ variant: "destructive", title: "Error de Base de Datos", description: firestoreError });
            setLoading(false);
        });
        
        return unsubscribe;
    };

    let unsubscribe: () => void;
    setupSubscription().then(unsub => {
        if (unsub) unsubscribe = unsub;
    });

    return () => {
        if (unsubscribe) unsubscribe();
    };
  }, [toast]);
  
  // Hook para los eventos de Google, se dispara solo cuando cambia el mes/vista
  useEffect(() => {
    fetchGoogleEvents(date);
  }, [date, fetchGoogleEvents]);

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

  const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date; }) => {
    const formattedDate = format(slotInfo.start, 'yyyy-MM-dd');
    router.push(`/dashboard/admin/appointments/day/${formattedDate}`);
  }, [router]);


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
      {selectedEvent && <AppointmentDetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}
