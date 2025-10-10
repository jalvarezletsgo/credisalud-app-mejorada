
'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/app/providers'; 
import { Header } from '@/components/Header';
import { MobileNavBar } from '@/components/MobileNavBar';
// La importación de ServiceCard es correcta con llaves, pero la forma en que se usa debe ser corregida.
import { ServiceCard } from '@/components/ServiceCard';

const services = [
  { name: 'Laboratorio', imgSrc: '/services/laboratorio.jpg' },
  { name: 'Ecografía', imgSrc: '/services/ecografia.jpg' },
  { name: 'Ginecología', imgSrc: '/services/ginecologia.jpg' },
  { name: 'Cardiología', imgSrc: '/services/cardiologia.jpg' },
  { name: 'Rayos-X', imgSrc: '/services/rayos-x.jpg' },
  { name: 'Odontología', imgSrc: '/services/odontologia.jpg' },
  { name: 'Traumatología', imgSrc: '/services/traumatologia.jpg' },
  { name: 'Farmacia', imgSrc: '/services/farmacia.jpg' },
];

export default function HomePage() {
  const { user, loading } = useFirebase();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') {
        router.replace('/admin');
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="text-center">
            <p className="text-lg font-semibold">CrediSalud</p>
            <p className="text-gray-500">Cargando tu experiencia...</p>
            </div>
        </div>
    );
  }

  if (user && user.role === 'admin') {
      return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="text-center">
            <p className="text-lg font-semibold">CrediSalud</p>
            <p className="text-gray-500">Redirigiendo al panel de administrador...</p>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="p-4 pb-20">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Bienvenido, {user?.displayName || 'invitado'}!</h1>
          <p className="text-gray-600">¿Qué necesitas hoy?</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {services.map(service => (
            // CORRECCIÓN FINAL: Adaptar las props a las que espera el componente ServiceCard
            <ServiceCard 
              key={service.name} 
              title={service.name}            // Se pasa `name` a `title`
              imageUrl={service.imgSrc}         // Se pasa `imgSrc` a `imageUrl`
              price=""                        // Se pasa un valor vacío para `price`
              description=""                // Se pasa un valor vacío para `description`
            />
          ))}
        </div>
      </main>
      <MobileNavBar />
    </div>
  );
}
