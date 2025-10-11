'use client';

import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { HeartPulse, Stethoscope, Tooth, Brain, Bone } from 'lucide-react';
import Link from 'next/link';

const specialties = [
  { name: 'Cardiología', icon: <HeartPulse className="h-8 w-8 text-primary" />, slug: 'cardiologia' },
  { name: 'Medicina General', icon: <Stethoscope className="h-8 w-8 text-primary" />, slug: 'medicina-general' },
  { name: 'Odontología', icon: <Tooth className="h-8 w-8 text-primary" />, slug: 'odontologia' },
  { name: 'Neurología', icon: <Brain className="h-8 w-8 text-primary" />, slug: 'neurologia' },
  { name: 'Traumatología', icon: <Bone className="h-8 w-8 text-primary" />, slug: 'traumatologia' },
];

export default function ScheduleAppointmentPage() {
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
                {specialty.icon}
                <CardTitle className="mt-4 text-base font-semibold">{specialty.name}</CardTitle>
                </CardHeader>
            </Card>
            </Link>
        ))}
        </div>
    </div>
  );
}
