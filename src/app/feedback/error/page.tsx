'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';
import { Suspense } from 'react';

function ErrorContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get('message') || 'Ha ocurrido un error inesperado.';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-secondary">
      <div className="bg-background p-10 rounded-lg shadow-xl text-center max-w-md">
        <AlertTriangle className="mx-auto h-16 w-16 text-destructive" />
        <h1 className="text-3xl font-bold mt-6">Hubo un Problema</h1>
        <p className="text-muted-foreground mt-2">
          {message}
        </p>
        <p className="text-xs text-muted-foreground mt-4">
          Si el problema persiste, por favor contacta a soporte.
        </p>
        <Button asChild className="mt-8">
          <Link href="/dashboard">Volver al Panel</Link>
        </Button>
      </div>
    </div>
  );
}

export default function ErrorPage() {
    return (
        <Suspense fallback={<div>Cargando...</div>}>
            <ErrorContent />
        </Suspense>
    )
}
