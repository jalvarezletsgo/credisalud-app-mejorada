'use client';

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Loader2, Send, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/api';

const CommentFormComponent = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [comment, setComment] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!token) {
            setError('Token de seguridad no encontrado. No se puede enviar el comentario.');
            return;
        }
        if (!comment.trim()) {
            setError('Por favor, escribe un comentario antes de enviar.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/feedback/comment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token, comment }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'No se pudo guardar el comentario.');
            }
            
            // Si todo va bien, redirigir a la página de gracias
            router.push('/feedback/thank-you?source=comment');

        } catch (err: any) {
            setError(err.message || 'Ocurrió un error inesperado.');
            setIsLoading(false);
        }
    };

    if (!token) {
        return (
             <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle className="flex items-center text-red-600"><AlertTriangle className="mr-2" /> Error de Enlace</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-700">No se encontró el identificador de seguridad en el enlace. Es posible que el enlace esté incompleto o haya sido modificado. Por favor, vuelve a intentarlo desde el correo electrónico original.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-lg shadow-2xl">
            <CardHeader>
                <CardTitle>Añadir un Comentario Adicional</CardTitle>
                <CardDescription>Tu opinión es muy importante para nosotros. Por favor, comparte cualquier detalle adicional sobre tu experiencia.</CardDescription>
            </CardHeader>
            <CardContent>
                <Textarea
                    placeholder="Escribe tus observaciones aquí..."
                    rows={6}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    disabled={isLoading}
                    className="resize-y"
                />
            </CardContent>
            <CardFooter className="flex flex-col items-start">
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                <Button onClick={handleSubmit} disabled={isLoading} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                    {isLoading ? 'Enviando...' : 'Enviar Comentario'}
                </Button>
            </CardFooter>
        </Card>
    );
}

export default function AddCommentPage() {
    return (
        <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4">
            <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin text-blue-600" />}>
                <CommentFormComponent />
            </Suspense>
        </div>
    );
}