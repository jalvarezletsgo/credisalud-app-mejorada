'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export default function GraciasPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-secondary">
      <div className="bg-background p-10 rounded-lg shadow-xl text-center max-w-md">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="text-3xl font-bold mt-6">¡Gracias!</h1>
        <p className="text-muted-foreground mt-2">
          Tu opinión ha sido registrada correctamente. Agradecemos tu tiempo y tu feedback.
        </p>
        <Button asChild className="mt-8">
          <Link href="/dashboard">Volver a mi Panel</Link>
        </Button>
      </div>
    </div>
  );
}
