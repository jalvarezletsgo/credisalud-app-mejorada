'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, MapPin, Building, Stethoscope } from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

// Services and Types for real data fetching
import { getAllSpecialties, Specialty, SpecialtySlug } from '@/features/specialties/services/specialtyService';
import type { UserProfile } from '@/types';

// La información del doctor que se expone al cliente es un subconjunto seguro.
export interface DoctorProfileForClient {
  id: string;
  nombre: string;
  apellido: string;
  imageUrl: string | null;
  city: string; 
  doctorInfo: {
      specialty: string;
      consultationPrice: number;
      clinicAddress?: string;
  };
}

interface SpecialistSelectorProps {
  onSelectionChange: (selection: { specialtyId: string | null; cityId: string | null; consultationType: string | null }) => void;
}

export const SpecialistSelector = ({ onSelectionChange }: SpecialistSelectorProps) => {
  const [consultationType, setConsultationType] = useState<string | null>(null);
  
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const [isLoadingSpecialties, setIsLoadingSpecialties] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // --- OBTENCIÓN DE ESPECIALIDADES ---
  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        setIsLoadingSpecialties(true);
        const data = await getAllSpecialties();
        setSpecialties(data);
      } catch (error) {
        console.error("Failed to fetch specialties:", error);
      } finally {
        setIsLoadingSpecialties(false);
      }
    };
    fetchSpecialties();
  }, []);
  
  // --- EFECTO PARA NOTIFICAR CAMBIOS ---
  useEffect(() => {
    onSelectionChange({ specialtyId: selectedSpecialty, cityId: selectedCity, consultationType });
  }, [selectedSpecialty, selectedCity, consultationType, onSelectionChange]);

  // --- LÓGICA CLAVE: ESCUCHAR DOCTORES EN TIEMPO REAL ---
  const handleSpecialtyChange = useCallback((specialtySlug: string) => {
    setSelectedSpecialty(specialtySlug);
    setSelectedCity(null);
    setAvailableCities([]);
    setIsLoadingCities(true);

    if (!specialtySlug) {
        setIsLoadingCities(false);
        return;
    }
    
    // CONSTRUIR LA CONSULTA DIRECTA A FIRESTORE
    const q = query(
      collection(db, 'profiles'),
      where('role', '==', 'doctor'),
      where('doctorInfo.isActive', '==', true),
      where('doctorInfo.specialtySlug', '==', specialtySlug)
    );

    // USAR onSnapshot para escuchar los cambios
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        console.warn(`[CLIENT] No doctors found for specialty slug: ${specialtySlug}`);
        setAvailableCities([]);
      } else {
        const citySet = new Set<string>();
        snapshot.forEach(doc => {
            const data = doc.data() as UserProfile;
            if (data.doctorInfo?.city) {
                citySet.add(data.doctorInfo.city);
            }
        });
        setAvailableCities(Array.from(citySet));
      }
      setIsLoadingCities(false);
    }, (error) => {
      console.error(`[CLIENT] Error fetching doctors for ${specialtySlug}:`, error);
      setIsLoadingCities(false);
    });

    // Limpiar el listener cuando el componente se desmonte o la especialidad cambie
    return () => unsubscribe();
  }, []);

  const handleCityChange = (cityId: string) => {
      setSelectedCity(cityId);
  };

  const handleConsultationTypeChange = (type: string) => {
      setConsultationType(type);
  }

  return (
    <div className="space-y-6">
        <div className="p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">1. Elige tu tipo de consulta</h3>
            <Select onValueChange={handleConsultationTypeChange} value={consultationType || ''}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Online o Presencial" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="presencial"> <Building className="inline-block mr-2 h-4 w-4" /> Presencial</SelectItem>
                    <SelectItem value="online"> <Stethoscope className="inline-block mr-2 h-4 w-4" /> Online</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div className="p-6 border rounded-lg shadow-sm bg-white">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">2. Selecciona tu especialista</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select onValueChange={handleSpecialtyChange} value={selectedSpecialty || ''} disabled={isLoadingSpecialties}>
                    <SelectTrigger>
                        <div className="flex items-center">
                            {isLoadingSpecialties ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Stethoscope className="h-4 w-4 mr-2" />}
                            <SelectValue placeholder={isLoadingSpecialties ? "Cargando..." : "Especialidad"} />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        {specialties.map(spec => (
                            <SelectItem key={spec.slug} value={spec.slug}>{spec.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select 
                    value={selectedCity || ''} 
                    onValueChange={handleCityChange}
                    disabled={!selectedSpecialty || isLoadingCities || availableCities.length === 0}
                >
                    <SelectTrigger>
                        <div className="flex items-center">
                            {isLoadingCities ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <MapPin className="h-4 w-4 mr-2" />}
                            <SelectValue placeholder={isLoadingCities ? "Buscando..." : (selectedSpecialty ? (availableCities.length > 0 ? "Ciudad" : "Sin ciudades disp.") : "Elige especialidad")} />
                        </div>
                    </SelectTrigger>
                    <SelectContent>
                        {availableCities.map(city => (
                             <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    </div>
  );
};
