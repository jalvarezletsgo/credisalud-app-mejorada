
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllSpecialties, type Specialty } from '../services/specialtyService';

/**
 * Muestra una lista de especialidades médicas obtenidas de forma asíncrona.
 * Muestra un estado de carga y maneja los errores durante la obtención de datos.
 */
export function SpecialtyList() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        setIsLoading(true);
        const data = await getAllSpecialties();
        setSpecialties(data);
      } catch (err) {
        console.error("Error al obtener las especialidades:", err);
        setError('No se pudieron cargar las especialidades. Por favor, intente más tarde.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSpecialties();
  }, []); // El array vacío asegura que se ejecute solo una vez al montar el componente

  if (isLoading) {
    return <SpecialtyListSkeleton />;
  }

  if (error) {
    return <div className="text-center text-red-500">{error}</div>;
  }

  if (specialties.length === 0) {
    return <div className="text-center text-muted-foreground">No hay especialidades disponibles en este momento.</div>;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
      {specialties.map((specialty) => {
        // Lógica de imagen actualizada
        const imageSlug = specialty.slug === 'cirugia-plastica' ? 'cirugias-plasticas' : specialty.slug;
        const imageUrl = specialty.imageUrl || `/img/services/${imageSlug}.jpg`;

        return (
          <Link href={`/dashboard/book-appointment`} key={specialty.slug}>
            <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden group">
              <div className="relative h-40 w-full">
                <Image
                  src={imageUrl}
                  alt={specialty.name}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                  style={{ objectFit: 'cover' }}
                  className="transition-transform duration-300 group-hover:scale-110"
                  // Añadimos onError como fallback por si una URL falla
                  onError={(e) => { (e.target as HTMLImageElement).src = '/img/services/fallback.jpg'; }}
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-10 transition-all duration-300"></div>
              </div>
              <CardHeader className="p-4 bg-background">
                <CardTitle className="text-center text-base font-semibold">{specialty.name}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Componente de esqueleto para mostrar mientras se carga la lista de especialidades.
 */
const SpecialtyListSkeleton = () => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
    {Array.from({ length: 8 }).map((_, index) => (
      <Card key={index} className="overflow-hidden">
        <Skeleton className="h-40 w-full" />
        <CardHeader className="p-4">
          <Skeleton className="h-6 w-3/4 mx-auto" />
        </CardHeader>
      </Card>
    ))}
  </div>
);
