
'use client'

import { useEffect, useState, useCallback } from 'react';
import { useFirebase } from '@/app/providers';
import { collection, query, where, getDocs, orderBy, Timestamp } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Calendar, Clock, Stethoscope, User, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface AppointmentDetails {
  id: string;
  date: string;
  time: string;
  doctorName: string;
  specialtyName: string;
}

const capitalizeFirstLetter = (string: string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

export const UpcomingAppointments = () => {
  const { user, firestore } = useFirebase();
  const [appointments, setAppointments] = useState<AppointmentDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = useCallback(async () => {
    if (!user || !firestore) {
        setLoading(false);
        return;
    };

    setLoading(true);
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const appointmentsQuery = query(
        collection(firestore, 'appointments'),
        where('patientUid', '==', user.uid),
        where('appointmentDate', '>=', Timestamp.fromDate(today)),
        orderBy('appointmentDate')
      );

      const appointmentSnapshot = await getDocs(appointmentsQuery);
      
      const detailedAppointments = appointmentSnapshot.docs.map(apt => {
        const data = apt.data();
        const appointmentDate = (data.appointmentDate as Timestamp).toDate();
        const formattedDate = format(appointmentDate, "EEEE, d 'de' MMMM", { locale: es });

        return {
          id: apt.id,
          date: capitalizeFirstLetter(formattedDate),
          time: format(appointmentDate, "h:mm a", { locale: es }),
          doctorName: data.doctorName || 'Doctor no encontrado',
          specialtyName: data.selectedSpecialty || 'Especialidad no encontrada',
        };
      });

      setAppointments(detailedAppointments);
    } catch (error) {
      console.error("Error fetching upcoming appointments:", error);
    }
    setLoading(false);
  }, [user, firestore]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="ml-2 text-muted-foreground">Cargando tus próximas citas...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mis Próximas Citas</CardTitle>
        {appointments.length === 0 && (
            <CardDescription>No tienes citas programadas por el momento.</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {appointments.length > 0 ? (
          appointments.map(apt => (
            <div key={apt.id} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between sm:items-center bg-gray-50/50">
              <div className="flex-grow space-y-2">
                <p className="font-bold text-blue-700 flex items-center capitalize"><Stethoscope className="w-4 h-4 mr-2"/>{apt.specialtyName}</p>
                <p className="text-sm text-muted-foreground flex items-center"><User className="w-4 h-4 mr-2"/>{apt.doctorName}</p>
              </div>
              <div className="text-sm text-right mt-2 sm:mt-0">
                  <p className="font-semibold flex items-center justify-end"><Calendar className="w-4 h-4 mr-2"/>{apt.date}</p>
                  <p className="text-blue-600 font-bold flex items-center justify-end"><Clock className="w-4 h-4 mr-2"/>{apt.time}</p>
              </div>
            </div>
          ))
        ) : (
            <div className="text-center py-4 text-sm text-muted-foreground">
                <p>Cuando agendes una cita, aparecerá aquí.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
};
