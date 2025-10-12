
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, dateFnsLocalizer, Event as BigCalendarEvent, ToolbarProps } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { doc, updateDoc, serverTimestamp, addDoc, collection, onSnapshot, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment as FirestoreAppointment, UserProfile } from '@/types';

import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar.css';

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/use-toast";
import { Search, HeartPulse } from 'lucide-react';

const locales = { 'es': es };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek: (date) => startOfWeek(date, { weekStartsOn: 1 }), getDay, locales });

interface CalendarEvent extends BigCalendarEvent {
    resource: FirestoreAppointment & { patientName: string };
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmada': return '#10b981'; // Verde
    case 'clinic_payment_pending': return '#f97316'; // Naranja
    case 'cancelada': return '#ef4444'; // Rojo
    case 'completada': return '#8b5cf6'; // Púrpura
    default: return '#6b7280'; // Gris
  }
};

const CustomToolbar = ({ label, view, date, onView, onNavigate }: ToolbarProps) => {
  const navigate = (action: 'PREV' | 'NEXT' | 'TODAY' | Date) => {
    onNavigate(action);
  };

  return (
    <div className="rbc-toolbar">
      <span className="rbc-btn-group">
        <button type="button" onClick={() => navigate('TODAY')}>Hoy</button>
        <button type="button" onClick={() => navigate(addMonths(date, -3))}>« 3M</button>
        <button type="button" onClick={() => navigate('PREV')}>Anterior</button>
        <button type="button" onClick={() => navigate('NEXT')}>Siguiente</button>
        <button type="button" onClick={() => navigate(addMonths(date, 3))}>3M »</button>
      </span>
      <span className="rbc-toolbar-label">{label}</span>
      <span className="rbc-btn-group">
        <button type="button" className={view === 'month' ? 'rbc-active' : ''} onClick={() => onView('month')}>Mes</button>
        <button type="button" className={view === 'week' ? 'rbc-active' : ''} onClick={() => onView('week')}>Semana</button>
        <button type="button" className={view === 'day' ? 'rbc-active' : ''} onClick={() => onView('day')}>Día</button>
        <button type="button" className={view === 'agenda' ? 'rbc-active' : ''} onClick={() => onView('agenda')}>Agenda</button>
      </span>
    </div>
  );
};


// Convertimos la obtención de perfiles en una función que se pueda llamar una vez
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
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<FirestoreAppointment>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();

  // Usaremos onSnapshot para tener datos en tiempo real
  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = collection(db, 'appointments');
    const unsubscribe = onSnapshot(q, async (appointmentSnapshot) => {
      try {
        const profilesMap = await getProfilesMap();
        
        const appointmentEvents: CalendarEvent[] = [];

        appointmentSnapshot.forEach(doc => {
          const apt = doc.data() as FirestoreAppointment;
          apt.id = doc.id; // Asignar el ID del documento
          
          const aptDate = apt.appointmentDate instanceof Timestamp ? apt.appointmentDate.toDate() : null;

          // Validamos que la cita tenga una fecha válida
          if (aptDate) {
            // CORRECCIÓN CLAVE: Usar 'patientUid' en lugar de 'patientId'
            const patientProfile = profilesMap.get(apt.patientUid);
            const patientName = patientProfile ? `${patientProfile.nombre || ''} ${patientProfile.apellido || ''}`.trim() : 'Paciente Desconocido';
            
            appointmentEvents.push({
              title: patientName || 'Cita sin nombre',
              start: aptDate,
              end: new Date(aptDate.getTime() + 45 * 60000), // Asume 45 min de duración
              resource: { ...apt, patientName: patientName },
            });
          }
        });
        
        setAllEvents(appointmentEvents);
        setError(null); // Limpiamos cualquier error previo si los datos cargan

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Ocurrió un error desconocido.";
        setError("No se pudieron cargar las citas. " + errorMessage);
        toast({
          variant: "destructive",
          title: "Error Crítico al Cargar Citas",
          description: "No se pudieron procesar las citas. " + errorMessage,
        });
      } finally {
        setLoading(false);
      }
    }, (err) => {
        const errorMessage = err instanceof Error ? err.message : "Fallo en la conexión a la base de datos.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Error de Suscripción",
          description: errorMessage,
        });
        setLoading(false);
    });

    // Limpiamos la suscripción al desmontar
    return () => unsubscribe();
  }, []);

  const filteredEvents = useMemo(() => {
    if (!searchTerm) {
      return allEvents;
    }
    return allEvents.filter(event => 
      event.resource.patientName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allEvents, searchTerm]);


  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setFormData(event.resource);
    setIsEditing(false);
    setIsPanelOpen(true);
  };

  const handleFormChange = (field: keyof FirestoreAppointment, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveChanges = async () => {
    if (!formData.id) return;
    try {
      const docRef = doc(db, 'appointments', formData.id);
      const dataToUpdate = { ...formData, updatedAt: serverTimestamp() };
      delete (dataToUpdate as any).id;
      delete (dataToUpdate as any).patientName;
      
      await updateDoc(docRef, dataToUpdate);
      
      toast({ title: "Cita Actualizada", description: "Los cambios se han guardado." });
      setIsPanelOpen(false);
      setIsEditing(false);
    } catch (error) {
      toast({ title: "Error", description: "No se pudieron guardar los cambios.", variant: "destructive" });
    }
  };

  const handleCreateProposal = async () => {
    if (!selectedEvent?.resource) return;
    try {
      const { id, patientName, doctorName, specialty } = selectedEvent.resource;
      const newProposalRef = await addDoc(collection(db, "proposals"), {
        appointmentId: id, 
        patientUid: selectedEvent.resource.patientUid, // Guardar el UID del paciente
        patientName, doctorName, specialty: specialty,
        status: 'draft', createdAt: serverTimestamp(),
      });
      router.push(`/dashboard/admin/proposals/${newProposalRef.id}`);
    } catch (error) {
      toast({ title: "Error", description: "No se pudo crear el presupuesto.", variant: "destructive" });
    }
  };

  const eventStyleGetter = (event: CalendarEvent) => ({ style: { backgroundColor: getStatusColor(event.resource.status), borderColor: 'transparent' } });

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
        <p className="text-xs mt-4 text-gray-500">Verifica la consola de desarrollador para más detalles. Puede ser un problema con los datos en Firestore.</p>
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
          components={{ toolbar: CustomToolbar }}
        />
      </div>

      <Sheet open={isPanelOpen} onOpenChange={setIsPanelOpen}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          {selectedEvent && (
            isEditing ? (
              <>
                <SheetHeader>
                  <SheetTitle>Editar Cita</SheetTitle>
                  <SheetDescription>Modifica los detalles para {selectedEvent.resource.patientName}.</SheetDescription>
                </SheetHeader>
                <div className="py-4 space-y-4">
                  <div><Label>Tipo de Consulta</Label><Select value={formData.consultationType} onValueChange={(v) => handleFormChange('consultationType', v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="Presencial">Presencial</SelectItem><SelectItem value="Online">Online</SelectItem></SelectContent></Select></div>
                  <div><Label>Estado de la Cita</Label><Select value={formData.status} onValueChange={(v) => handleFormChange('status', v)}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="clinic_payment_pending">Pago en Clínica (Pendiente)</SelectItem><SelectItem value="confirmada">Confirmada</SelectItem><SelectItem value="cancelada">Cancelada</SelectItem><SelectItem value="completada">Completada</SelectItem></SelectContent></Select></div>
                  <div><Label>Ciudad</Label><Input value={formData.selectedCity} onChange={e => handleFormChange('selectedCity', e.target.value)} /></div>
                  
                  <div className="pt-4 mt-4 border-t">
                    <h4 className="font-semibold mb-2">Detalles del Pago (CrediSalud)</h4>
                    <p className="text-sm text-gray-600 mb-3">Datos: Pago Móvil Banesco, CI 15763269, Tel 04125509276</p>
                    <div className="space-y-4">
                      <div><Label htmlFor="paymentConfirmationNumber">Nro. de Confirmación</Label><Input id="paymentConfirmationNumber" value={formData.paymentConfirmationNumber || ''} onChange={e => handleFormChange('paymentConfirmationNumber', e.target.value)} /></div>
                      <div>
                        <Label>Comprobante de Pago</Label>
                        {(formData as any).paymentImageUrl ? (
                          <a href={(formData as any).paymentImageUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline block mt-1">Ver imagen del comprobante</a>
                        ) : (
                          <p className="text-sm text-gray-500 mt-1">No se ha subido comprobante.</p>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
                <SheetFooter className="mt-6">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancelar</Button>
                  <Button onClick={handleSaveChanges}>Guardar Cambios</Button>
                </SheetFooter>
              </>
            ) : (
              <>
                <SheetHeader>
                  <SheetTitle>Detalles de la Cita</SheetTitle>
                  <SheetDescription>Para {selectedEvent.resource.patientName}</SheetDescription>
                </SheetHeader>
                <div className="py-4 space-y-3">
                  <p><strong>Fecha y Hora:</strong> {selectedEvent.start ? format(selectedEvent.start, "EEEE, d 'de' MMMM, h:mm a", { locale: es }) : "N/A"}</p>
                  <p><strong>Doctor:</strong> {selectedEvent.resource.doctorName}</p>
                  <p><strong>Especialidad:</strong> {selectedEvent.resource.specialty}</p>
                  <p><strong>Tipo de Consulta:</strong> {selectedEvent.resource.consultationType}</p>
                  <p><strong>Ciudad:</strong> {selectedEvent.resource.selectedCity}</p>
                  <p><strong>Estado:</strong> <span className="font-mono bg-gray-100 px-2 py-1 rounded">{selectedEvent.resource.status}</span></p>
                  
                  <div className="pt-4 mt-4 border-t">
                    <h4 className="font-semibold mb-2">Información de Pago</h4>
                    <p><strong>Nro. Confirmación:</strong> {selectedEvent.resource.paymentConfirmationNumber || 'No disponible'}</p>
                    {(selectedEvent.resource as any).paymentImageUrl && (
                      <a href={(selectedEvent.resource as any).paymentImageUrl} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline mt-1 inline-block">Ver comprobante</a>
                    )}
                  </div>

                </div>
                <SheetFooter className="mt-6 flex flex-col sm:flex-row sm:justify-end sm:space-x-2">
                  <Button variant="outline" onClick={() => toast({ title: "Recordatorio (Próximamente)", description: "Esta función enviará un recordatorio al paciente."})}>Enviar Recordatorio</Button>
                  <Button variant="outline" onClick={handleCreateProposal}>Agregar Presupuesto</Button>
                  <Button onClick={() => setIsEditing(true)}>Editar Cita</Button>
                </SheetFooter>
              </>
            )
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

    