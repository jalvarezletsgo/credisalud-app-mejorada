'use client'

import { useState } from 'react';
import { useFirebase } from '@/app/providers';
import { doc, setDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox'; // Ruta corregida
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'; // Ruta corregida
import { toast } from 'sonner';

// --- Constantes y Tipos ---
const DAYS_OF_WEEK = [
  { id: 'lunes', label: 'Lunes' },
  { id: 'martes', label: 'Martes' },
  { id: 'miercoles', label: 'Miércoles' },
  { id: 'jueves', label: 'Jueves' },
  { id: 'viernes', label: 'Viernes' },
  { id: 'sabado', label: 'Sábado' },
  { id: 'domingo', label: 'Domingo' },
];

const generateTimeSlots = () => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = h.toString().padStart(2, '0');
      const minute = m.toString().padStart(2, '0');
      slots.push(`${hour}:${minute}`);
    }
  }
  return slots;
};

const TIME_SLOTS = generateTimeSlots();

type Availability = {
  [key: string]: { start: string; end: string } | null;
};

export default function DoctorProfilePage() {
  const { user, firestore } = useFirebase(); // CORRECCIÓN: Usar 'user' en lugar de 'auth'
  const [availability, setAvailability] = useState<Availability>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleDayToggle = (dayId: string, checked: boolean) => { // CORRECIÓN: Añadir tipo 'boolean'
    setAvailability(prev => ({
      ...prev,
      [dayId]: checked ? { start: '09:00', end: '17:00' } : null,
    }));
  };

  const handleTimeChange = (dayId: string, type: 'start' | 'end', value: string) => { // CORRECIÓN: Añadir tipo 'string'
    setAvailability(prev => {
        const dayAvailability = prev[dayId];
        if (!dayAvailability) return prev;
        return {
            ...prev,
            [dayId]: { ...dayAvailability, [type]: value },
        };
    });
  };

  const handleSaveChanges = async () => {
    if (!user || !firestore) { // CORRECCIÓN: Comprobar 'user'
      toast.error('Error: Debes estar autenticado para guardar.');
      return;
    }

    setIsSaving(true);
    try {
      const doctorProfileRef = doc(firestore, 'profiles', user.uid); // CORRECIÓN: Usar 'user.uid'
      
      const finalAvailability = Object.entries(availability)
        .filter(([_, value]) => value !== null)
        .reduce((acc, [key, value]) => {
          acc[key] = value!;
          return acc;
        }, {} as { [key: string]: { start: string; end: string } });
        
      await setDoc(doctorProfileRef, { availability: finalAvailability }, { merge: true });
      toast.success('¡Horario guardado con éxito!');
    } catch (error) {
      console.error("Error saving availability:", error);
      toast.error('Hubo un problema al guardar tu horario.');
    }
    setIsSaving(false);
  };

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Gestiona tu Perfil y Horarios</CardTitle>
          <CardDescription>
            Define los días y horas en los que estarás disponible para recibir citas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 rounded-md border p-4">
            <h3 className="font-semibold mb-4">Horario de Consultas</h3>
            {DAYS_OF_WEEK.map(({ id, label }) => (
              <div key={id} className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={id}
                    checked={!!availability[id]}
                    onCheckedChange={(checked: boolean) => handleDayToggle(id, checked)} // CORRECIÓN: Añadir tipo 'boolean'
                  />
                  <Label htmlFor={id} className="font-medium w-24">{label}</Label>
                </div>
                {availability[id] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-8 pt-2">
                      <div>
                          <Label htmlFor={`${id}-start`} className="text-xs text-muted-foreground">Hora de Inicio</Label>
                           <Select value={availability[id]?.start} onValueChange={(value: string) => handleTimeChange(id, 'start', value)}> // CORRECIÓN: Añadir tipo 'string'
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                  {TIME_SLOTS.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                              </SelectContent>
                          </Select>
                      </div>
                      <div>
                          <Label htmlFor={`${id}-end`} className="text-xs text-muted-foreground">Hora de Fin</Label>
                           <Select value={availability[id]?.end} onValueChange={(value: string) => handleTimeChange(id, 'end', value)}> // CORRECIÓN: Añadir tipo 'string'
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                  {TIME_SLOTS.map(time => <SelectItem key={time} value={time}>{time}</SelectItem>)}
                              </SelectContent>
                          </Select>
                      </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleSaveChanges} disabled={isSaving}>
            {isSaving ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
