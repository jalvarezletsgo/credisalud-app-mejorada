'use client';

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import CustomerProgressPanel from './customer-progress-panel';
import Link from 'next/link';
import Image from "next/image"; // Importar el componente Image de Next.js

// --- INICIO: LISTA DE SERVICIOS ACTUALIZADA Y VERIFICADA ---
const services = [
    {
        title: "Cirugías Plásticas",
        price: "Según evaluación",
        description: "Transforma tu figura con nuestros especialistas certificados.",
        imageUrl: "/img/services/cirugias-plasticas.jpg",
        slug: "cirugia-plastica",
    },
    {
        title: "Tratamientos Estéticos",
        price: "Desde $80",
        description: "Rejuvenece tu piel y resalta tu belleza sin cirugía.",
        imageUrl: "/img/services/tratamientos-esteticos.jpg",
        slug: "dermatologia", 
    },
    {
        title: "Odontología",
        price: "Desde $40",
        description: "Salud bucal integral para toda la familia.",
        imageUrl: "/img/services/odontologia.jpg",
        slug: "odontologia",
    },
    {
        title: "Ginecología y Obstetricia",
        price: "Desde $60",
        description: "Cuidado integral de la salud de la mujer.",
        imageUrl: "/img/services/ginecologia.jpg",
        slug: "ginecologia-y-obstetricia", 
    },
    {
        title: "Urología",
        price: "Desde $60",
        description: "Especialistas en el sistema urinario y reproductivo masculino.",
        imageUrl: "/img/services/urologia.jpg",
        slug: "urologia",
    },
    {
        title: "Traumatología",
        price: "Desde $55",
        description: "Atención especializada en lesiones del sistema musculoesquelético.",
        imageUrl: "/img/services/traumatologia.jpg",
        slug: "traumatologia",
    },
    {
        title: "Quirófanos",
        price: "Según procedimiento",
        description: "Acceso a instalaciones quirúrgicas de primer nivel.",
        imageUrl: "/img/services/quirofanos.jpg", 
        slug: "quirofanos", 
    },
    {
        title: "Laboratorio",
        price: "Desde $10",
        description: "Exámenes de sangre y pruebas diagnósticas precisas.",
        imageUrl: "/img/services/laboratorio.jpg",
        slug: "laboratorio",
    },
    {
        title: "Prueba de Esfuerzo",
        price: "Desde $75",
        description: "Evaluación cardiovascular completa.",
        imageUrl: "/img/services/prueba_de_esfuerzo.jpg",
        slug: "prueba-de-esfuerzo",
    },
    {
        title: "Pediatría",
        price: "Desde $45",
        description: "La mejor atención para los más pequeños.",
        imageUrl: "/img/services/pediatria.jpg",
        slug: "pediatria",
    },
];
// --- FIN: LISTA DE SERVICIOS ACTUALIZADA Y VERIFICADA ---

// --- INICIO: ServiceCard CORREGIDO con next/image ---
const ServiceCard = ({ service }: { service: typeof services[0] }) => (
    <Link href={`/dashboard/schedule-appointment/${service.slug}`}>
        <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer h-full group">
            <div className="relative h-40 w-full">
                <Image
                    src={service.imageUrl}
                    alt={service.title}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="transition-transform duration-300 group-hover:scale-105"
                />
            </div>
            <CardContent className="p-4">
                <h3 className="text-lg font-semibold text-foreground">{service.title}</h3>
                <p className="text-sm font-bold text-blue-600 mt-1">{service.price}</p>
                <p className="text-xs text-muted-foreground mt-2">{service.description}</p>
            </CardContent>
        </Card>
    </Link>
);
// --- FIN: ServiceCard CORREGIDO con next/image ---

const ServiceMarketplace = () => (
    <div className="w-full">
        <header className="mb-6">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Buscar especialidades, médicos, productos..."
                    className="w-full pl-10 pr-4 py-2 h-12 text-base border-2 focus-visible:ring-primary"
                />
            </div>
        </header>
        <main>
            <h2 className="text-2xl font-bold tracking-tight mb-4">Categorías Principales</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {services.map((service) => (
                    <ServiceCard key={service.title} service={service} />
                ))}
            </div>
        </main>
    </div>
);

export default function PatientPanelPage() {
    const { userProfile } = useAuth();
    
    const progressStep = userProfile?.progressStep ?? 1;

    if (progressStep > 1) {
        return <CustomerProgressPanel currentStep={progressStep} />;
    }

    return <ServiceMarketplace />;
}
