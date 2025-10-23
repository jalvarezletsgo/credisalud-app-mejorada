
'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle } from 'lucide-react';

const ThankYouContent = () => {
    const searchParams = useSearchParams();
    const error = searchParams.get('error');

    let title = "¡Gracias por tu Feedback!";
    let message = "Tu opinión ha sido registrada y nos ayuda a mejorar cada día. ¡Valoramos mucho tu tiempo!";
    let icon = <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />;

    if (error) {
        title = "Hubo un Problema";
        icon = <XCircle className="h-16 w-16 text-red-500 mx-auto" />;
        switch (error) {
            case 'invalid_token':
                message = "El enlace que utilizaste parece haber expirado o no es válido. No te preocupes, esto puede suceder si ha pasado mucho tiempo.";
                break;
            case 'not_found':
                message = "No pudimos encontrar la cita asociada a este enlace. Es posible que haya sido modificada.";
                break;
            case 'already_processed':
                message = "¡Gracias! Ya habíamos registrado una respuesta para esta cita. No es necesario que hagas nada más.";
                break;
            default:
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
                <a href="/dashboard" className="mt-8 inline-block bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300">
                    Volver a mi Panel
                </a>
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
