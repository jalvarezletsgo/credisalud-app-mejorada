
'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers'; 
import { Header } from '@/components/Header';
import { MobileNavBar } from '@/components/MobileNavBar';
import Link from 'next/link';
import { ServiceCard } from '@/components/ServiceCard';
import { Button } from '@/components/ui/button';

const services = [
  { id: "cirugias-plasticas", title: "Cirugías Plásticas", price: "Consulta personalizada", description: "Modela tu cuerpo y realza tu belleza.", imageUrl: "/services/cirugias-plasticas.jpg" },
  { id: "tratamientos-esteticos", title: "Tratamientos Estéticos", price: "Desde $50", description: "Rejuvenecimiento facial y corporal sin cirugía.", imageUrl: "/services/tratamientos-esteticos.jpg" },
  { id: "ginecologia", title: "Ginecología", price: "Desde $60", description: "Cuidado integral de la salud de la mujer.", imageUrl: "/services/ginecologia.jpg" },
  { id: "quirofano", title: "Quirófano", price: "Según procedimiento", description: "Instalaciones modernas para cirugías.", imageUrl: "/services/quirofano.jpg" },
  { id: "cardiologia", title: "Cardiología", price: "Desde $50", description: "Atención del corazón y sistema circulatorio.", imageUrl: "/services/cardiologia.jpg" },
  { id: "prueba-de-esfuerzo", title: "Prueba de Esfuerzo", price: "Desde $120", description: "Evalúa la salud de tu corazón bajo esfuerzo.", imageUrl: "/services/prueba-de-esfuerzo.jpg" },
  { id: "laboratorio", title: "Laboratorio", price: "Desde $20", description: "Análisis clínicos para un diagnóstico preciso.", imageUrl: "/services/laboratorio.jpg" },
  { id: "farmacia", title: "Farmacia", price: "Según producto", description: "Medicamentos y productos para tu bienestar.", imageUrl: "/services/farmacia.jpg" },
  { id: "odontologia", title: "Odontología", price: "Consulta desde $30", description: "Salud bucal integral para toda la familia.", imageUrl: "/services/odontologia.jpg" },
  { id: "traumatologia", title: "Traumatología", price: "Consulta desde $70", description: "Atención a lesiones del sistema musculoesquelético.", imageUrl: "/services/traumatologia.jpg" },
  { id: "ecografia", title: "Ecografía", price: "Desde $40", description: "Imágenes diagnósticas para visualizar órganos internos.", imageUrl: "/services/ecografia.jpg" },
  { id: "rayos-x", title: "Rayos X", price: "Desde $35", description: "Estudios radiológicos para diagnóstico de lesiones.", imageUrl: "/services/rayos-x.jpg" },
];


export default function HomePage() {
  const { user, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') {
        router.replace('/dashboard/admin');
      } else {
        router.replace('/dashboard/client');
      }
    }
  }, [user, loading, router]);

  // Si no hay usuario, se muestra la landing page pública.
   if (loading || user) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="text-center">
            <p className="text-lg font-semibold">CrediSalud</p>
            <p className="text-gray-500">Cargando tu experiencia...</p>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="p-4 pb-20">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Bienvenido a CrediSalud</h1>
          <p className="text-gray-600">Tu ecosistema de salud y bienestar financiero.</p>
        </div>

        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Marketplace de Servicios</h2>
            <Button asChild variant="default">
                <Link href="/login">Agendar Cita</Link>
            </Button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {services.map((service) => (
            <Link key={service.id} href={`/login`} passHref>
                <ServiceCard
                    title={service.title}
                    price={service.price}
                    description={service.description}
                    imageUrl={service.imageUrl}
                />
            </Link>
          ))}
        </div>
      </main>
      <MobileNavBar />
    </div>
  );
}

