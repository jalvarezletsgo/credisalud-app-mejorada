'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { FileText, Loader2, Send, HeartPulse, Sparkles, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal, UserProfile } from '@/types';
import { calculateFinancials, CREDIPULSE_BENEFIT_THRESHOLD } from '@/features/finance/services/financialService';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

export default function MyPlanPage() {
  const { user, userProfile } = useAuth();
  const { toast } = useToast();
  
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  
  // Estados para el formulario de contra-propuesta
  const [patientInitialOffer, setPatientInitialOffer] = useState<number | undefined>();
  const [patientMonthlyOffer, setPatientMonthlyOffer] = useState<number | undefined>();

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'proposals'),
      where('patientUid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const proposalDoc = snapshot.docs[0];
        const proposalData = { id: proposalDoc.id, ...proposalDoc.data() } as Proposal;
        setProposal(proposalData);
        setPatientInitialOffer(proposalData.patientInitialOffer);
        setPatientMonthlyOffer(proposalData.patientMonthlyOffer);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching proposal: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar la información de tu plan.' });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, toast]);

  const handleSendCounterProposal = async () => {
      if (!proposal || !patientInitialOffer || !patientMonthlyOffer) {
          toast({ variant: 'destructive', title: 'Datos incompletos', description: 'Por favor, introduce tu oferta de pago inicial y cuota mensual.' });
          return;
      }
      
      setIsSending(true);
      try {
          const proposalRef = doc(db, 'proposals', proposal.id);
          await updateDoc(proposalRef, {
              patientInitialOffer,
              patientMonthlyOffer,
              status: 'negotiation', // <-- ¡NUEVO ESTADO!
              proposalStage: 'negotiation',
          });
          toast({ title: 'Contra-propuesta enviada', description: 'El equipo de CrediSalud revisará tu oferta y te contactará pronto.' });
      } catch (error) {
          console.error("Error al enviar la contra-propuesta:", error);
          toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar tu contra-propuesta.' });
      } finally {
          setIsSending(false);
      }
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-full p-10">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="ml-4">Buscando tu plan de financiamiento...</p>
        </div>
    );
  }

  if (!proposal) {
    return (
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Aún no tienes un plan activo</CardTitle>
            <CardDescription>
              Una vez que uno de nuestros doctores genere un presupuesto para ti, aparecerá aquí para que puedas gestionarlo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-8 border-2 border-dashed rounded-lg text-center">
              <p className="text-muted-foreground font-semibold">¿Listo para empezar?</p>
              <p className="text-sm text-muted-foreground mt-2">Agenda tu primera cita de valoración para recibir una propuesta.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const financials = calculateFinancials({
    doctorBudget: proposal.appointmentBudgetAmount,
    initialPercent: proposal.doctorMinimumUpfrontPercent,
    crediPulse: userProfile?.crediPulse,
    months: proposal.doctorSuggestedMonths,
  });
  
  const isNegotiationDisabled = proposal.status !== 'sent';
  const negotiationMessage = proposal.status === 'draft' ? 'El administrador aún está trabajando en tu propuesta.'
    : proposal.status === 'negotiation' ? 'Tu contra-propuesta ya ha sido enviada y está en revisión.'
    : ['approved', 'rejected'].includes(proposal.status) ? 'La negociación para esta propuesta ha finalizado.'
    : '';

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
        <div className="flex items-center gap-4 mb-8">
            <FileText className="h-10 w-10 text-primary" />
            <div>
            <h1 className="text-3xl font-bold">Mi Plan de Pago</h1>
            <p className="text-muted-foreground">Gestiona tu financiamiento, realiza pagos y haz contra-propuestas.</p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Columna de Propuesta Original */}
            <Card>
                <CardHeader>
                    <CardTitle>Propuesta Original de CrediSalud</CardTitle>
                    <CardDescription>Estos son los términos iniciales sugeridos por nuestro equipo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p><strong>Tratamiento:</strong> {proposal.treatmentDescription || 'No especificado'}</p>
                    <div className="space-y-4 rounded-lg border bg-secondary/50 p-4">
                        <div className="flex justify-between items-baseline"><span className="text-muted-foreground">Monto Total:</span> <span className="font-bold text-lg text-primary">${financials.finalTotal.toFixed(2)}</span></div>
                        <div className="flex justify-between items-baseline"><span className="text-muted-foreground">Pago Inicial Sugerido:</span> <span className="font-bold text-lg">${financials.initialPayment.finalAmount.toFixed(2)}</span></div>
                        <div className="flex justify-between items-baseline"><span className="text-muted-foreground">Cuota Mensual Sugerida:</span> <span className="font-bold text-lg">${financials.monthlyPayment.toFixed(2)} x {proposal.doctorSuggestedMonths || 0} meses</span></div>
                    </div>
                </CardContent>
            </Card>

            {/* Columna de Contra-propuesta */}
            <Card className="shadow-lg border-primary">
                 <CardHeader>
                    <CardTitle>Haz tu Contra-propuesta</CardTitle>
                    <CardDescription>Si los términos originales no se ajustan, dinos qué funciona para ti.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="initial-offer">Mi oferta de pago inicial ($)</Label>
                        <Input
                            id="initial-offer"
                            type="number"
                            placeholder="Ej: 500"
                            value={patientInitialOffer || ''}
                            onChange={(e) => setPatientInitialOffer(Number(e.target.value))}
                            disabled={isSending || isNegotiationDisabled}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="monthly-offer">Mi oferta de cuota mensual ($)</Label>
                        <Input
                            id="monthly-offer"
                            type="number"
                            placeholder="Ej: 80"
                            value={patientMonthlyOffer || ''}
                            onChange={(e) => setPatientMonthlyOffer(Number(e.target.value))}
                            disabled={isSending || isNegotiationDisabled}
                        />
                    </div>
                    {negotiationMessage && <p className="text-sm font-semibold text-center text-amber-700 bg-amber-50 p-3 rounded-md">{negotiationMessage}</p>}
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSendCounterProposal} className="w-full" disabled={isSending || isNegotiationDisabled}>
                        {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        {isSending ? 'Enviando...' : 'Enviar Contra-propuesta'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    </div>
  );
}
