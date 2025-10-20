'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal } from '@/types';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function FormalizationReviewPage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, 'proposals'), where('status', '==', 'approved'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const approvedProposals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal));
      setProposals(approvedProposals);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching proposals for formalization: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las propuestas por formalizar.' });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);

  const handleActivatePlan = async (proposalId: string) => {
    setActivatingId(proposalId);
    try {
      const proposalRef = doc(db, 'proposals', proposalId);
      await updateDoc(proposalRef, {
        status: 'active', // The final step!
        planActivatedDate: new Date(),
      });
      toast({
        title: '¡Plan Activado!',
        description: 'El plan de financiamiento del paciente ahora está activo.',
        className: 'bg-green-100 text-green-800',
      });
    } catch (error) {
      console.error("Error activating plan: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo activar el plan.' });
    } finally {
      setActivatingId(null);
    }
  };

  if (loading) {
    return <div className="flex items-center"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Cargando propuestas aprobadas...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Revisión de Formalización</h1>
        <p className="text-muted-foreground mt-2">
          Aquí se listan las propuestas aprobadas por los pacientes. Confirma los pagos y documentos para activar el plan.
        </p>
      </div>

      {proposals.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
          <ShieldCheck className="h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">No hay propuestas pendientes</h2>
          <p className="mt-2 text-muted-foreground">Cuando un paciente apruebe un plan, aparecerá aquí para su formalización.</p>
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {proposals.map((p) => (
            <Card key={p.id}>
              <CardHeader>
                <CardTitle>{p.patientName}</CardTitle>
                <CardDescription>Tratamiento: {p.treatmentDescription}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p><strong>Doctor:</strong> {p.doctorName}</p>
                <p><strong>Aprobado el:</strong> {p.patientDecisionDate ? format(p.patientDecisionDate.toDate(), "d MMM yyyy, h:mm a", { locale: es }) : 'N/A'}</p>
                <div className="border-t pt-2">
                    <p><strong>Monto Financiado:</strong> ${p.appointmentBudgetAmount?.toFixed(2) ?? '0.00'}</p> 
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  onClick={() => handleActivatePlan(p.id)} 
                  disabled={activatingId === p.id}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {activatingId === p.id ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Activando...</>
                  ) : (
                    <><CheckCircle className="mr-2 h-4 w-4" /> Marcar como Formalizado y Activar Plan</>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
