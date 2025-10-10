'use client'

import { useState, useEffect, useCallback } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'moment/locale/es';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useFirebase } from '@/app/providers';
import { collection, getDocs, Timestamp, doc, updateDoc } from 'firebase/firestore';
import Link from 'next/link';
import { useRouter } from 'next/navigation';


import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeftIcon, Calendar as CalendarIcon, Clock, Stethoscope, User, PencilIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Loader2 } from '@/components/icons';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


moment.locale('es');
const localizer = momentLocalizer(moment);

interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource: Appointment;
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

const statusOptions: { [key: string]: string } = {
    clinic_payment_pending: 'Pago en Clínica Pendiente',
    pending: 'Pendiente',
    confirmed: 'Confirmada',
    cancelled: 'Cancelada',
    atendida: 'Atendida',
};

const statusStyles: { [key: string]: string } = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  atendida: 'bg-gray-100 text-gray-800',
  clinic_payment_pending: 'bg-blue-100 text-blue-800',
  default: 'bg-gray-100 text-gray-800'
};

export default function AdminAppointmentsPage() {
  const { firestore } = useFirebase();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const fetchAppointments = useCallback(async () => {
    if (!firestore) return;
    setLoading(true);
    setError(null);
    try {
      const appointmentsCollection = collection(firestore, 'appointments');
      const querySnapshot = await getDocs(appointmentsCollection);
      
      const appointmentsData: Appointment[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Appointment, 'id'>),
      }));

      appointmentsData.sort((a, b) => b.appointmentDate.toDate().getTime() - a.appointmentDate.toDate().getTime());
      setAppointments(appointmentsData);

      const events: CalendarEvent[] = appointmentsData.map(app => {
        const startDate = app.appointmentDate.toDate();
        const endDate = moment(startDate).add(1, 'hour').toDate();
        return {
          title: `${app.patientName} ${app.patientLastName} - ${app.selectedSpecialty}`,
          start: startDate,
          end: endDate,
          resource: app,
        };
      });
      setCalendarEvents(events);

    } catch (err) {
      console.error("Error fetching appointments: ", err);
      setError('No se pudieron cargar las citas.');
    }
    setLoading(false);
  }, [firestore]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);
  
  const handleSelectAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAppointment(null);
  };
  
  const handleEditAppointment = () => {
    if (selectedAppointment) {
      router.push(`/dashboard/admin/appointments/${selectedAppointment.id}/edit`);
    }
  };


  const handleStatusChange = async (newStatus: string) => {
    if (!firestore || !selectedAppointment) return;

    setIsUpdating(true);
    try {
        const appointmentRef = doc(firestore, 'appointments', selectedAppointment.id);
        await updateDoc(appointmentRef, {
            status: newStatus
        });
        
        // Actualizar la UI inmediatamente
        const updatedAppointments = appointments.map(app => 
            app.id === selectedAppointment.id ? { ...app, status: newStatus } : app
        );
        setAppointments(updatedAppointments);

        const updatedEvents = calendarEvents.map(event => 
            event.resource.id === selectedAppointment.id ? { ...event, resource: { ...event.resource, status: newStatus } } : event
        );
        setCalendarEvents(updatedEvents);

        setSelectedAppointment(prev => prev ? { ...prev, status: newStatus } : null);

    } catch (err) {
        console.error("Error updating status: ", err);
        setError("No se pudo actualizar el estado de la cita.");
    } finally {
        setIsUpdating(false);
    }
  };


  const CalendarView = () => (
    <Card>
      <CardHeader>
        <CardTitle>Vista de Calendario</CardTitle>
        <CardDescription>Visualización de todas las citas. Haz clic en una cita para ver los detalles y gestionarla.</CardDescription>
      </CardHeader>
      <CardContent style={{ height: '70vh' }}>
        {loading ? (
          <div className="flex items-center justify-center h-full"><Loader2 className="h-8 w-8 animate-spin" /><p className="ml-2">Cargando calendario...</p></div>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <BigCalendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            onSelectEvent={(event: CalendarEvent) => handleSelectAppointment(event.resource)}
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
  );

  const ListView = () => (
    <Card>
      <CardHeader>
        <CardTitle>Listado de Citas</CardTitle>
        <CardDescription>Todas las citas del sistema, ordenadas por fecha. Haz clic en una para gestionarla.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha y Hora</TableHead>
                <TableHead>Paciente</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Especialidad</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24"><div className="flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /><p className="ml-2">Cargando citas...</p></div></TableCell></TableRow>
              ) : error ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24 text-red-500">{error}</TableCell></TableRow>
              ) : appointments.length > 0 ? (
                appointments.map(apt => {
                  const statusInfo = statusStyles[apt.status] || statusStyles.default;
                  const statusText = statusOptions[apt.status] || apt.status;
                  return (
                    <TableRow key={apt.id} onClick={() => handleSelectAppointment(apt)} className="cursor-pointer hover:bg-gray-50">
                      <TableCell>{moment(apt.appointmentDate.toDate()).format('DD/MM/YYYY, h:mm a')}</TableCell>
                      <TableCell>{`${apt.patientName} ${apt.patientLastName}`}</TableCell>
                      <TableCell>{apt.doctorName}</TableCell>
                      <TableCell>{apt.selectedSpecialty}</TableCell>
                      <TableCell>
                        <span className={`font-medium px-2 py-1 text-xs rounded-full ${statusInfo}`}>{statusText}</span>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow><TableCell colSpan={5} className="text-center h-24">No se encontraron citas.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calendario Global</h1>
        <Link href="/admin">
          <Button variant="outline">
            <ArrowLeftIcon className="mr-2 h-4 w-4" />
            Volver al Panel
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="list">
        <TabsList className="grid w-full grid-cols-2 md:w-1/3">
          <TabsTrigger value="list">Listado de Citas</TabsTrigger>
          <TabsTrigger value="calendar">Calendario Visual</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <ListView />
        </TabsContent>
        <TabsContent value="calendar">
          <CalendarView />
        </TabsContent>
      </Tabs>
      
      {selectedAppointment && (
        <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Gestionar Cita</AlertDialogTitle>
                    <AlertDialogDescription>
                      Gestiona el estado o edita los detalles de la cita para <span className="font-bold">{`${selectedAppointment.patientName} ${selectedAppointment.patientLastName}`}</span>.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="space-y-3 py-4 text-sm border-t border-b">
                    <div className="flex items-center"><User className="w-4 h-4 mr-2 text-gray-500" /> Paciente: <span className="font-semibold ml-1">{`${selectedAppointment.patientName} ${selectedAppointment.patientLastName}`}</span></div>
                    <div className="flex items-center"><Stethoscope className="w-4 h-4 mr-2 text-gray-500" /> Doctor: <span className="font-semibold ml-1">{selectedAppointment.doctorName}</span></div>
                    <div className="flex items-center"><CalendarIcon className="w-4 h-4 mr-2 text-gray-500" /> Fecha: <span className="font-semibold ml-1">{moment(selectedAppointment.appointmentDate.toDate()).format('dddd, DD [de] MMMM [de] YYYY')}</span></div>
                    <div className="flex items-center"><Clock className="w-4 h-4 mr-2 text-gray-500" /> Hora: <span className="font-semibold ml-1">{moment(selectedAppointment.appointmentDate.toDate()).format('h:mm a')}</span></div>
                    <div className="flex items-center">Estado actual: 
                        <span className={`font-medium px-2 py-1 text-xs rounded-full ml-2 ${statusStyles[selectedAppointment.status] || statusStyles.default}`}>{statusOptions[selectedAppointment.status] || selectedAppointment.status}</span>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Cambiar Estado:</label>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(statusOptions).map(([key, value]) => (
                        <Button 
                          key={key}
                          variant={selectedAppointment.status === key ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleStatusChange(key)}
                          disabled={isUpdating}
                        >
                          {isUpdating && selectedAppointment.status !== key ? <Loader2 className="w-4 h-4 animate-spin"/> : value}
                        </Button>
                      ))}
                    </div>
                </div>

                <AlertDialogFooter className="mt-4 pt-4 border-t sm:justify-between">
                    <Button variant="secondary" onClick={handleEditAppointment}>
                        <PencilIcon className="mr-2 h-4 w-4"/>
                        Editar Cita (Reagendar/Reasignar)
                    </Button>
                    <AlertDialogCancel onClick={handleCloseModal} disabled={isUpdating}>Cerrar</AlertDialogCancel>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
