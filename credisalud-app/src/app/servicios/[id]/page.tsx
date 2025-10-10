'use client'

import { useParams } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from '@/components/ui/separator'
import Link from 'next/link'
import { ArrowLeftIcon, ShoppingCartIcon, StarIcon } from '@/components/icons' // Asumiremos que crearemos este archivo

// --- Datos de Ejemplo (los mismos que en el dashboard) ---
// En una aplicación real, esto se obtendría de una base de datos usando el `id`
const services = [
  { id: "consulta-cardiologia", title: "Consulta Cardiología", description: "Evaluación completa con especialista en enfermedades del corazón. Incluye electrocardiograma y revisión de historial médico.", longDescription: "Nuestra consulta de cardiología ofrece una evaluación exhaustiva para diagnosticar y tratar enfermedades cardiovasculares. Dirigida por un cardiólogo certificado, la consulta incluye un electrocardiograma (ECG), medición de la presión arterial, y una revisión detallada de su historial clínico y factores de riesgo. Ideal para chequeos preventivos o para el manejo de condiciones existentes.", price: "$50", image: "/placeholders/cardiology.jpg", category: "Consultas" },
  { id: "examen-de-sangre", title: "Examen de Sangre Completo", description: "Análisis de perfil lipídico, hemograma y más.", longDescription: "Este chequeo sanguíneo completo es una herramienta vital para evaluar su salud general. Incluye un hemograma completo (CBC), panel metabólico completo (CMP), perfil de lípidos (colesterol y triglicéridos) y marcadores inflamatorios. Los resultados pueden ayudar a detectar una amplia gama de condiciones, desde anemia hasta riesgo de enfermedad cardíaca.", price: "$35", image: "/placeholders/lab.jpg", category: "Laboratorio" },
  { id: "kit-fisioterapia", title: "Kit de Fisioterapia", description: "Bandas de resistencia y pelota de ejercicio.", longDescription: "Inicie su programa de rehabilitación o fitness en casa con nuestro kit básico de fisioterapia. Incluye un juego de bandas de resistencia de varios niveles, una pelota de ejercicio duradera y una guía de ejercicios básicos para ayudarle a mejorar la fuerza, la flexibilidad y el equilibrio. Perfecto para la recuperación de lesiones o el acondicionamiento general.", price: "$25", image: "/placeholders/physio.jpg", category: "Equipos" },
  { id: "consulta-odontologica", title: "Consulta Odontológica", description: "Limpieza y revisión dental profesional.", longDescription: "Mantenga su salud bucal con una consulta odontológica profesional. Nuestro servicio incluye una limpieza dental profunda para eliminar placa y sarro, pulido de dientes, y una revisión completa por parte del odontólogo para detectar caries, enfermedades de las encías u otros problemas potenciales. Incluye recomendaciones personalizadas para su higiene bucal.", price: "$40", image: "/placeholders/dental.jpg", category: "Consultas" },
  { id: "acetaminofen", title: "Caja de Acetaminofén", description: "Analgésico para alivio del dolor. 20 tabletas.", longDescription: "Alivio rápido y efectivo para el dolor de cabeza, dolores musculares, artritis menor, y para reducir la fiebre. Cada tableta contiene 500 mg de acetaminofén. Este paquete de 20 tabletas es un elemento esencial para cualquier botiquín de primeros auxilios en el hogar.", price: "$5", image: "/placeholders/pharma.jpg", category: "Farmacia" },
  { id: "prueba-de-esfuerzo", title: "Prueba de Esfuerzo", description: "Mide la respuesta del corazón a la actividad.", longDescription: "La prueba de esfuerzo, también conocida como ergometría, evalúa cómo funciona su corazón mientras hace ejercicio en una cinta rodante o bicicleta estática. Ayuda a determinar el riesgo de enfermedad coronaria y la capacidad de ejercicio segura. El procedimiento es supervisado continuamente por personal médico calificado.", price: "$120", image: "/placeholders/stress-test.jpg", category: "Laboratorio" }
];


export default function ServiceDetailPage() {
  const params = useParams();
  const serviceId = params.id as string;

  // Encontrar el servicio basado en el ID de la URL
  const service = services.find(s => s.id === serviceId);

  if (!service) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center">
        <h1 className="text-2xl font-bold">Servicio no encontrado</h1>
        <Link href="/dashboard">
          <Button className="mt-4">Volver al Panel</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cabecera simplificada */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <Link href="/dashboard">
            <Button variant="outline" size="icon">
              <ArrowLeftIcon className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold ml-4">Detalles del Servicio</h1>
        </div>
      </header>

      {/* Contenido de la página */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Columna de la Imagen */}
          <div className="relative aspect-square">
            <Image 
              src={service.image} 
              alt={`Imagen de ${service.title}`}
              layout="fill"
              objectFit="cover"
              className="rounded-lg shadow-md bg-gray-200"
            />
          </div>

          {/* Columna de la Información */}
          <div>
            <span className="text-sm font-semibold text-blue-600 uppercase">{service.category}</span>
            <h1 className="text-3xl md:text-4xl font-bold mt-1">{service.title}</h1>
            
            <div className="flex items-center mt-3">
                <div className="flex items-center text-yellow-500">
                    <StarIcon className="w-5 h-5"/><StarIcon className="w-5 h-5"/><StarIcon className="w-5 h-5"/><StarIcon className="w-5 h-5"/><StarIcon className="w-5 h-5 opacity-50"/>
                </div>
                <span className="ml-2 text-sm text-gray-500">(123 valoraciones)</span>
            </div>

            <p className="text-3xl font-bold text-gray-800 my-4">{service.price}</p>

            <Separator className="my-6" />
            
            <p className="text-base text-gray-600 leading-relaxed">{service.longDescription}</p>

            <div className="mt-8 flex items-center gap-4">
                <Button size="lg" className="flex-grow">
                    <ShoppingCartIcon className="w-5 h-5 mr-2"/>
                    Añadir al Carrito
                </Button>
                <Button size="lg" variant="outline">
                    Comprar Ahora
                </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
