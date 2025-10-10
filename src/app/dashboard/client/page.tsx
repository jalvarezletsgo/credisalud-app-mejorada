
'use client'

import { Header } from "@/components/Header";
import { ServiceCard } from "@/components/ServiceCard";
import { useFirebase } from "@/app/providers";
import { CrediPulse } from "@/components/dashboard/CrediPulse";
import { ReferralCard } from "@/components/dashboard/ReferralCard";
import { UpcomingAppointments } from "@/components/dashboard/UpcomingAppointments";
import { MobileNavBar } from "@/components/MobileNavBar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';

const services = [
  { title: "Cirugías Plásticas", price: "Consulta personalizada", description: "Modela tu cuerpo y realza tu belleza.", imageUrl: "/services/cirugias-plasticas.jpg" },
  { title: "Tratamientos Estéticos", price: "Desde $50", description: "Rejuvenecimiento facial y corporal sin cirugía.", imageUrl: "/services/tratamientos-esteticos.jpg" },
  { title: "Ginecología", price: "Desde $60", description: "Cuidado integral de la salud de la mujer.", imageUrl: "/services/ginecologia.jpg" },
  { title: "Quirófano", price: "Según procedimiento", description: "Instalaciones modernas para cirugías.", imageUrl: "/services/quirofano.jpg" },
  { title: "Cardiología", price: "Desde $50", description: "Atención del corazón y sistema circulatorio.", imageUrl: "/services/cardiologia.jpg" },
  { title: "Prueba de Esfuerzo", price: "Desde $120", description: "Evalúa la salud de tu corazón bajo esfuerzo.", imageUrl: "/services/prueba-de-esfuerzo.jpg" },
  { title: "Laboratorio", price: "Desde $20", description: "Análisis clínicos para un diagnóstico preciso.", imageUrl: "/services/laboratorio.jpg" },
  { title: "Farmacia", price: "Según producto", description: "Medicamentos y productos para tu bienestar.", imageUrl: "/services/farmacia.jpg" },
  { title: "Odontología", price: "Consulta desde $30", description: "Salud bucal integral para toda la familia.", imageUrl: "/services/odontologia.jpg" },
  { title: "Traumatología", price: "Consulta desde $70", description: "Atención a lesiones del sistema musculoesquelético.", imageUrl: "/services/traumatologia.jpg" },
  { title: "Ecografía", price: "Desde $40", description: "Imágenes diagnósticas para visualizar órganos internos.", imageUrl: "/services/ecografia.jpg" },
  { title: "Rayos X", price: "Desde $35", description: "Estudios radiológicos para diagnóstico de lesiones.", imageUrl: "/services/rayos-x.jpg" },
];

// Componentes de tarjetas para el panel de usuario
const MyPlanCard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Mi Plan</CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-sm text-muted-foreground mb-4">Detalles de tu plan actual.</p>
      <Button className="w-full">Ver Detalles</Button>
    </CardContent>
  </Card>
);

const CotidianaCard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Cotidiana</CardTitle>
    </CardHeader>
    <CardContent>
       <p className="text-sm text-muted-foreground mb-4">Tu guía de bienestar diario.</p>
      <Button className="w-full">Explorar</Button>
    </CardContent>
  </Card>
);

export default function UnifiedAndResponsivePage() {
  const { user, loading } = useFirebase();

  const UserDashboard = () => (
    <aside className="space-y-6">
      <UpcomingAppointments />
      <MyPlanCard />
      <CrediPulse />
      <CotidianaCard />
      <ReferralCard />
    </aside>
  );

  const Marketplace = () => (
    <div>
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Marketplace de Servicios</h2>
            <Button asChild variant="default">
                <Link href="/dashboard/client/schedule">Agendar Cita</Link>
            </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {services.map((service) => (
            <ServiceCard
            key={service.title}
            title={service.title}
            price={service.price}
            description={service.description}
            imageUrl={service.imageUrl}
            />
        ))}
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Columna Izquierda: Marketplace de Servicios */}
          <div className="lg:col-span-2 order-2 lg:order-1">
            <Marketplace />
          </div>

          {/* Columna Derecha: Paneles de Usuario (Visible solo si está logueado) */}
          { !loading && user && (
             <div className="lg:col-span-1 order-1 lg:order-2">
                <UserDashboard />
             </div>
          )}

        </div>
      </main>

      <div className="pb-20 lg:pb-0"></div> 

      <MobileNavBar />
    </div>
  );
}
