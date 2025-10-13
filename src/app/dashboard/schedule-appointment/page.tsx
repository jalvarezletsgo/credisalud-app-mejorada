'use client';

import { Card, CardHeader, CardTitle } from '@/components/ui/card';
// Importamos los iconos que usaremos para las especialidades reales
import { Scissors, Stethoscope, Ear, Sparkles, Activity, HeartPulse, Bone } from 'lucide-react';
import Link from 'next/link';
// Importamos nuestra nueva función y el tipo para los slugs
import { getAllSpecialties, SpecialtySlug } from '@/lib/doctors';
import React from 'react';

// Creamos un mapa para asignar un icono a cada especialidad real
const iconMap: Record<SpecialtySlug, React.JSX.Element> = {
  'cirugia-plastica': <Scissors className="h-8 w-8 text-primary" />,
  'ginecologia-y-obstetricia': <HeartPulse className="h-8 w-8 text-primary" />,
  'dermatologia': <Sparkles className="h-8 w-8 text-primary" />,
  'medicina-interna': <Activity className="h-8 w-8 text-primary" />,
  'pediatria': <Stethoscope className="h-8 w-8 text-primary" />,
  'otorrinolaringologia': <Ear className="h-8 w-8 text-primary" />,
  'odontologia': <Stethoscope className="h-8 w-8 text-primary" />,
  'urologia': <Stethoscope className="h-8 w-8 text-primary" />,
  'traumatologia': <Bone className="h-8 w-8 text-primary" />,

};

export default function ScheduleAppointmentPage() {
  // Obtenemos la lista de especialidades DINÁMICA y REAL
  const specialties = getAllSpecialties();

  return (
    <div>
        <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Agendar Nueva Cita</h1>
        <p className="text-muted-foreground mt-2">Paso 1: Elige una especialidad</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {specialties.map((specialty) => (
            <Link href={`/dashboard/schedule-appointment/${specialty.slug}`} key={specialty.slug}>
            <Card className="hover:bg-accent transition-colors cursor-pointer flex flex-col items-center justify-center p-6 text-center h-full">
                <CardHeader>
                {/* Usamos el mapa para obtener el icono correcto. Si no existe, usamos uno por defecto. */}
                {iconMap[specialty.slug] || <Stethoscope className="h-8 w-8 text-primary" />}
                <CardTitle className="mt-4 text-base font-semibold">{specialty.name}</CardTitle>
                </CardHeader>
            </Card>
            </Link>
        ))}
        </div>
    </div>
  );
}
