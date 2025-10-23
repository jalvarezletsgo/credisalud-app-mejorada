'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ThankYouContent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const error = searchParams.get('error');

    let title = "¡Gracias por tu Feedback!";
    let message = "Tu opinión ha sido registrada y nos ayuda a mejorar cada día. ¡Valoramos mucho tu tiempo!";
    let icon = <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />;

    if (error) {
        title = "Hubo un Problema";
        icon = <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto" />;
        switch (error) {
            case 'invalid_token':
                message = "El enlace que utilizaste parece haber expirado o no es válido. No te preocupes, esto puede suceder si ha pasado mucho tiempo.";
                break;
            case 'not_found':
                message = "No pudimos encontrar la cita asociada a este enlace. Es posible que haya sido modificada o eliminada.";
                break;
            case 'already_processed':
                title = "¡Ya teníamos tu respuesta!";
                icon = <CheckCircle className="h-16 w-16 text-blue-500 mx-auto" />;
                message = "¡Gracias! Ya habíamos registrado una respuesta para esta cita. No es necesario que hagas nada más.";
                break;
            default:
                icon = <XCircle className="h-16 w-16 text-red-500 mx-auto" />;
                message = "Ocurrió un error inesperado al procesar tu solicitud. Por favor, intenta de nuevo más tarde.";
                break;
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center text-center p-4">
            <div className="bg-white p-8 md:p-12 rounded-2xl shadow-lg max-w-md w-full">
                <div className="mb-6">
                    {icon}
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-3">{title}</h1>
                <p className="text-gray-600">{message}</p>
                <Button onClick={() => router.push('/dashboard')} className="mt-8 w-full md:w-auto">
                    Volver a mi Panel
                </Button>
            </div>
        </div>
    );
};

export default function ThankYouPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <ThankYouContent />
        </Suspense>
    );
}
