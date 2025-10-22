'use client';

import React, { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, MapPin, Building, Stethoscope } from 'lucide-react';

// Services and Types for real data fetching
import { getAllSpecialties, Specialty } from '@/features/specialties/services/specialtyService';
import { getDoctorsBySpecialtyForClient, type DoctorProfileForClient } from '@/features/doctors/actions';
import type { SpecialtySlug } from '@/features/specialties/services/specialtyService';

interface SpecialistSelectorProps {
  onSelectionChange: (selection: { specialtyId: string | null; cityId: string | null; consultationType: string | null }) => void;
  // NUEVA PROP PARA DEPURACIÓN
  onDebugData: (data: any) => void;
}

export const SpecialistSelector = ({ onSelectionChange, onDebugData }: SpecialistSelectorProps) => {
  const [consultationType, setConsultationType] = useState<string | null>(null);
  
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [availableCities, setAvailableCities] = useState<string[]>([]);
  
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const [isLoadingSpecialties, setIsLoadingSpecialties] = useState(true);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // 1. Fetch all specialties when the component first loads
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
  
  // 2. Notify the parent page of any selection change
  useEffect(() => {
    onSelectionChange({ specialtyId: selectedSpecialty, cityId: selectedCity, consultationType });
  }, [selectedSpecialty, selectedCity, consultationType, onSelectionChange]);

  // 3. Handle specialty selection to fetch relevant cities
  const handleSpecialtyChange = async (specialtySlug: string) => {
    setSelectedSpecialty(specialtySlug);
    setSelectedCity(null); // Reset city
    setAvailableCities([]); // Clear old city list
    onDebugData(null); // Limpiar datos de depuración
    
    if (!specialtySlug) return;

    try {
      setIsLoadingCities(true);
      const response = await getDoctorsBySpecialtyForClient(specialtySlug as SpecialtySlug);
      
      // *** INICIO DE LA LÓGICA DE DEPURACIÓN ***
      // Pasamos la respuesta COMPLETA al componente padre para mostrarla
      onDebugData(response); 
      // *** FIN DE LA LÓGICA DE DEPURACIÓN ***

      // Lógica para extraer ciudades
      if (response && response.doctors) {
          const citySet = new Set(response.doctors.map(doctor => doctor.city).filter(Boolean));
          setAvailableCities(Array.from(citySet));
      } else {
          setAvailableCities([]);
      }

    } catch (error) {
      console.error(`Failed to fetch doctors via Server Action for ${specialtySlug}:`, error);
      onDebugData({ error: `Error en Server Action: ${error instanceof Error ? error.message : String(error)}` });
    } finally {
      setIsLoadingCities(false);
    }
  };

  const handleCityChange = (cityId: string) => {
      setSelectedCity(cityId);
  };

  const handleConsultationTypeChange = (type: string) => {
      setConsultationType(type);
  }

  return (
    <div className="space-y-6">
        {/* --- PASO 1: TIPO DE CONSULTA --- */}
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

        {/* --- PASO 2: ESPECIALISTA Y CIUDAD --- */}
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
                            <SelectValue placeholder={isLoadingCities ? "Buscando..." : (selectedSpecialty ? "Ciudad" : "Elige especialidad")} />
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
