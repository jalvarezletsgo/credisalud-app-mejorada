'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, DollarSign, AlertCircle } from 'lucide-react';
import { getDoctorsBySpecialty, type DoctorProfile } from '../services/doctorService';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface DoctorListProps {
  specialtySlug: SpecialtySlug;
}

interface State {
  specialtyName: string | null;
  doctors: DoctorProfile[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Muestra la lista de doctores para una especialidad, obteniendo los datos de forma asíncrona.
 */
export function DoctorList({ specialtySlug }: DoctorListProps) {
  const [state, setState] = useState<State>({
    specialtyName: null,
    doctors: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setState({ specialtyName: null, doctors: [], isLoading: true, error: null });
        const response = await getDoctorsBySpecialty(specialtySlug);
        setState({ ...response, isLoading: false, error: null });
      } catch (err) {
        console.error(`Error al obtener doctores para ${specialtySlug}:`, err);
        setState({
          specialtyName: null,
          doctors: [],
          isLoading: false,
          error: 'No se pudieron cargar los doctores. Inténtelo de nuevo.',
        });
      }
    };

    fetchDoctors();
  }, [specialtySlug]);

  const { specialtyName, doctors, isLoading, error } = state;

  // --- Estados de Carga y Error ---
  if (isLoading) {
    return <DoctorListSkeleton />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  // --- Caso: Especialidad no encontrada ---
  if (!specialtyName) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold">Especialidad no encontrada</h1>
        <p className="text-muted-foreground mt-2">La especialidad que buscas no existe.</p>
        <Button asChild className="mt-4">
          <Link href="/dashboard/schedule-appointment">Elegir otra especialidad</Link>
        </Button>
      </div>
    );
  }

  // --- Renderizado Principal ---
  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Agendar Cita: {specialtyName}</h1>
        <p className="text-muted-foreground mt-2">Paso 2: Elige un doctor</p>
      </div>

      {/* Caso: No hay doctores */}
      {doctors.length === 0 ? (
        <NoDoctorsMessage specialtyName={specialtyName} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} specialtySlug={specialtySlug} />
          ))}
        </div>
      )}
    </div>
  );
}

// --- Componentes de Soporte ---

const DoctorCard = ({ doctor, specialtySlug }: { doctor: DoctorProfile; specialtySlug: SpecialtySlug }) => (
  <Card className="flex flex-col">
    <CardHeader className="items-center text-center">
      <Image
        src={doctor.imageUrl || ''}
        alt={`Foto de ${doctor.nombre} ${doctor.apellido}`}
        width={100}
        height={100}
        className="rounded-full border-4 border-primary/20 object-cover"
      />
      <CardTitle className="mt-4">{`${doctor.nombre} ${doctor.apellido}`}</CardTitle>
    </CardHeader>
    <CardContent className="flex-grow flex flex-col items-center text-center space-y-2">
      <div className="flex items-center text-muted-foreground">
        <MapPin className="h-4 w-4 mr-2" />
        <span className="text-sm">{doctor.doctorInfo.clinicAddress}</span>
      </div>
      <div className="flex items-center text-secondary-foreground font-semibold">
        <DollarSign className="h-4 w-4 mr-1" />
        <span className="text-base">{doctor.doctorInfo.consultationPrice.toFixed(2)}</span>
        <span className="text-sm text-muted-foreground ml-1">/ Consulta</span>
      </div>
    </CardContent>
    <CardFooter>
      <Button asChild className="w-full">
        <Link href={`/dashboard/schedule-appointment/${specialtySlug}/${doctor.id}`}>
          Ver Agenda
        </Link>
      </Button>
    </CardFooter>
  </Card>
);

const NoDoctorsMessage = ({ specialtyName }: { specialtyName: string }) => (
  <div className="text-center max-w-xl mx-auto">
    <p className="text-lg mb-4">Lo sentimos, no hay doctores disponibles para <strong>{specialtyName}</strong>.</p>
    <p className="text-muted-foreground mb-6">Estamos ampliando nuestra red. Intenta más tarde o elige otra especialidad.</p>
    <Button asChild>
      <Link href="/dashboard/schedule-appointment">Ver otras especialidades</Link>
    </Button>
  </div>
);

const ErrorMessage = ({ message }: { message: string }) => (
    <div className="text-center max-w-xl mx-auto p-4 border border-destructive/50 bg-destructive/10 rounded-lg">
        <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
        <h2 className="mt-4 text-lg font-semibold">Error</h2>
        <p className="text-muted-foreground mt-2">{message}</p>
    </div>
);

const DoctorListSkeleton = () => (
  <div>
    <div className="mb-8 text-center">
      <Skeleton className="h-10 w-64 mx-auto" />
      <Skeleton className="h-5 w-48 mx-auto mt-3" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index}>
          <CardHeader className="items-center text-center">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="h-6 w-3/4 mt-4" />
          </CardHeader>
          <CardContent className="flex-grow flex flex-col items-center space-y-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-full" />
          </CardFooter>
        </Card>
      ))}
    </div>
  </div>
);
