'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { FileText, MessageSquare, Bot, ArrowRight } from 'lucide-react';
import Link from 'next/link';


export default function MyPlanPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();

  if (!user || !userProfile) {
    return <div>Cargando...</div>;
  }

  const fullName = `${userProfile.nombre || ''} ${userProfile.apellido || ''}`.trim() || user.email;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <FileText className="h-10 w-10 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Mi Plan de Pago</h1>
          <p className="text-muted-foreground">Gestiona tu financiamiento, realiza pagos y haz contra-propuestas.</p>
        </div>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Estado Actual del Plan</CardTitle>
          <CardDescription>
            Aquí verás los detalles de tu propuesta de financiamiento una vez que sea aprobada.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="p-8 border-2 border-dashed rounded-lg text-center">
                <p className="text-muted-foreground font-semibold">Aún no tienes un plan activo.</p>
                <p className="text-sm text-muted-foreground mt-2">Cuando tu propuesta sea aprobada, aquí podrás ver tus cuotas, fechas de pago y realizar abonos.</p>
            </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg mt-8">
        <CardHeader>
          <CardTitle>Negociación de Propuesta</CardTitle>
          <CardDescription>
            Si la propuesta inicial no se ajusta a tus necesidades, puedes proponer nuevos términos aquí.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="p-8 border-2 border-dashed rounded-lg text-center">
                <p className="text-muted-foreground font-semibold">Próximamente: Formulario de Contra-propuesta</p>
                <p className="text-sm text-muted-foreground mt-2">En nuestro siguiente paso, aquí construiremos el formulario para que puedas enviar tu propia oferta de pago inicial y número de cuotas.</p>
                 <Button className="mt-4" disabled>
                    Enviar Contra-propuesta
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
