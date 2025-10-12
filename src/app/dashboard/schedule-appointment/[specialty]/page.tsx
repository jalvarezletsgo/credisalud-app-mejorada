'use client';

import { useParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
// Importamos nuestras funciones y tipos actualizados
import { getDoctorsBySpecialty, SpecialtySlug } from '@/lib/doctors';
// Importamos los iconos para la nueva información
import { MapPin, DollarSign } from 'lucide-react';

export default function SelectDoctorPage() {
  const params = useParams();
  const specialtySlug = params.specialty as SpecialtySlug;
  
  // Esta función ahora devuelve los doctores correctos gracias a nuestros cambios anteriores
  const { specialtyName, doctors } = getDoctorsBySpecialty(specialtySlug);
  
  if (!specialtyName) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center text-center">
            <h1 className="text-2xl font-bold">Especialidad no encontrada</h1>
            <p className="text-muted-foreground mt-2">La especialidad que buscas no existe.</p>
            <Button asChild className="mt-4">
                <Link href="/dashboard/schedule-appointment">Elegir otra especialidad</Link>
            </Button>
        </div>
      )
  }

  return (
    <div>
        <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Agendar Cita: {specialtyName}</h1>
        <p className="text-muted-foreground mt-2">Paso 2: Elige un doctor</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {doctors.map((doctor) => (
            <Card key={doctor.id} className="flex flex-col">
                <CardHeader className="items-center text-center">
                    <Image
                        src={doctor.imageUrl}
                        alt={`Foto de ${doctor.name}`}
                        width={100}
                        height={100}
                        className="rounded-full border-4 border-primary/20"
                    />
                    <CardTitle className="mt-4">{doctor.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col items-center text-center space-y-2">
                    {/* --- INICIO DE LA MEJORA --- */}
                    <div className="flex items-center text-muted-foreground">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="text-sm">{doctor.city}</span>
                    </div>
                    <div className="flex items-center text-secondary-foreground font-semibold">
                        <DollarSign className="h-4 w-4 mr-1" />
                        <span className="text-base">{doctor.consultationPrice.toFixed(2)}</span>
                        <span className="text-sm text-muted-foreground ml-1">/ Consulta</span>
                    </div>
                    {/* --- FIN DE LA MEJORA --- */}
                </CardContent>
                <CardFooter>
                    <Button asChild className="w-full">
                        {/* El link ya funciona correctamente con el ID de texto */}
                        <Link href={`/dashboard/schedule-appointment/${specialtySlug}/${doctor.id}`}>
                          Ver Agenda
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        ))}
        </div>

    </div>
  );
}
