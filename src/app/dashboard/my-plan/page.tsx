'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Scroll, MessageSquareQuote, Download, Mail } from 'lucide-react';
import { useEffect, useState, UIEvent } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal, Payment } from '@/types';
import JourneyStepper from '@/components/shared/JourneyStepper';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateFinancials } from '@/features/finance/services/financialService';
import InitialPaymentManager from '@/components/shared/InitialPaymentManager';
import FinancingProgressBar from '@/components/shared/FinancingProgressBar';
import html2pdf from 'html2pdf.js';

const getStepFromProposal = (proposal: Proposal | null): number => {
    if (!proposal) return 1;
    if (proposal.status === 'active' || proposal.status === 'completed') return 4;
    // Si el contrato está aceptado, ya estamos en el paso 3, independientemente del pago
    if (proposal.contractAcceptedDate || proposal.status === 'approved') return 3; 
    if (proposal.status === 'sent' || proposal.status === 'negotiation' || proposal.status === 'draft') return 2;
    return 1;
};

const ContractContent = ({ proposal, patientName }: { proposal: Proposal, patientName: string }) => {
    const formalizationDate = proposal.createdAt?.toDate().toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' }) || 'Fecha no disponible';
    
    const financials = calculateFinancials({
        doctorBudget: proposal.appointmentBudgetAmount,
        initialPercent: proposal.doctorMinimumUpfrontPercent,
        months: proposal.doctorSuggestedMonths,
    });

    return (
        <div id="contract-to-print" className="prose prose-sm max-w-none text-gray-700 bg-white p-8">
            <header className="not-prose mb-8 flex items-center justify-between">
                <div className="w-1/4">
                    <Image src="https://firebasestorage.googleapis.com/v0/b/credisalud-agenda.firebasestorage.app/o/CrediSalud_1%20Logos%20y%20Variaciones.png?alt=media&token=59f65970-cdc4-42f5-b804-3ddee952c87c" alt="Logo CrediSalud" width={140} height={45} />
                </div>
                <div className="w-1/2 text-center">
                    <p className="font-bold italic text-sm">Salud a tu alcance</p>
                </div>
                <div className="w-1/4 text-right text-xs text-gray-500">
                    <p>Venezuela, CCS</p>
                    <p>{formalizationDate}</p>
                </div>
            </header>
            <h2 className="text-xl font-bold text-center">Contrato de Adhesión para Plan de Financiamiento</h2>
            
            <h4>Partes Involucradas:</h4>
            <p>El presente contrato se celebra entre <strong>CREDISALUD C.A.</strong>, en adelante "LA ADMINISTRADORA", y <strong>{patientName}</strong>, en adelante "EL AFILIADO".</p>
            
            <h4>Cláusulas:</h4>
            <ol>
                <li><strong>Objeto del Contrato:</strong> LA ADMINISTRADORA se compromete a actuar como intermediario para facilitar el acceso de EL AFILIADO a servicios médicos y de bienestar, mediante un sistema de financiamiento colectivo y progresivo.</li>
                <li><strong>Condiciones de Adhesión:</strong> EL AFILIADO declara ser mayor de edad y poseer la capacidad legal para obligarse según los términos de este contrato. La adhesión se formaliza con la aceptación digital del presente documento.</li>
                <li><strong>Del Plan de Financiamiento:</strong> Tras una cita de valoración, LA ADMINISTRADORA presentará a EL AFILIADO una propuesta de financiamiento basada en el presupuesto del especialista. El monto final del plan incluirá el costo del tratamiento más una comisión de servicio para LA ADMINISTRADORA.</li>
                <li><strong>Aprobación y Formalización:</strong> EL AFILIADO podrá aceptar, rechazar o negociar la propuesta. Una vez aceptada, deberá cubrir los Gastos Administrativos, equivalentes al {financials.adminFee / financials.finalTotal * 100}% del monto total del plan, para iniciar la formalización.</li>
                <li><strong>De la Adjudicación del Procedimiento:</strong> La programación del procedimiento médico o estético se autorizará una vez que EL AFILIADO haya cubierto un aporte de capital mínimo equivalente al {proposal.doctorMinimumUpfrontPercent}% del valor total del plan, lo que corresponde a un monto de <strong>${financials.initialPayment.finalAmount.toFixed(2)} USD</strong>.</li>
                <li><strong>Sistema de Aportes y Pagos:</strong> EL AFILIADO se compromete a realizar aportes mensuales o periódicos. El monto total a financiar es de <strong>${financials.amountToFinance.toFixed(2)} USD</strong>, con cuotas sugeridas de <strong>${financials.monthlyPayment.toFixed(2)} USD</strong> por un período de <strong>{proposal.doctorSuggestedMonths} meses</strong>.</li>
                <li><strong>Moneda de Pago:</strong> Todos los montos y pagos se expresan y deben realizarse en Dólares de los Estados Unidos de América (USD) o su equivalente en Bolívares (Bs.) a la tasa de cambio vigente al momento del pago, según lo determine LA ADMINISTRADORA.</li>
                <li><strong>Mora y Consecuencias:</strong> El retraso en los aportes generará una penalización sobre el Credi-Pulso de EL AFILIADO. La mora superior a 60 días podría resultar en la suspensión temporal del plan y la necesidad de una renegociación.</li>
                <li><strong>Credi-Pulso:</strong> EL AFILIADO reconoce y acepta el sistema de gamificación "Credi-Pulso" como el mecanismo para medir su comportamiento y confiabilidad dentro de la plataforma. Un Credi-Pulso elevado puede desbloquear beneficios como reducciones en el aporte de activación.</li>
                <li><strong>Confidencialidad:</strong> LA ADMINISTRADORA se compromete a resguardar la confidencialidad de la información médica y personal de EL AFILIADO de acuerdo con las leyes vigentes.</li>
                <li><strong>Aceptación:</strong> La aceptación digital de este contrato por parte de EL AFILIADO implica la comprensión y el acuerdo total con todas las cláusulas aquí expuestas.</li>
            </ol>

            <div className="not-prose mt-12 pt-8 border-t-2 text-center text-xs text-gray-600">
                <p>En fe de lo cual, las partes aceptan el presente contrato de forma digital.</p>
                <p className="mt-8">_________________________<br/><strong>{patientName}</strong><br/>(EL AFILIADO)</p>
                <p className="mt-8">_________________________<br/><strong>CREDISALUD C.A.</strong><br/>(LA ADMINISTRADORA)</p>
            </div>
        </div>
    );
};


export default function MyPlanPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);

  const [initialOffer, setInitialOffer] = useState('');
  const [monthlyOffer, setMonthlyOffer] = useState('');


  // --- useEffect para obtener la propuesta principal ---
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
        setLoading(false);
        return;
    }

    const q = query(collection(db, 'proposals'), where('patientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            setProposal(null);
        } else {
            setProposal({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Proposal);
        }
        setLoading(false);
    }, (error) => {
        console.error("Error fetching proposal:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading]);

  // --- useEffect para obtener los pagos de la propuesta encontrada ---
  useEffect(() => {
    if (!proposal) {
        setPayments([]); // Si no hay propuesta, no hay pagos
        return;
    }

    const paymentsQuery = query(collection(db, 'proposals', proposal.id, 'payments'), orderBy('createdAt', 'asc'));
    const unsubscribePayments = onSnapshot(paymentsQuery, (paymentSnapshot) => {
        setPayments(paymentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment)));
    }, (error) => {
        console.error("Error fetching payments:", error);
    });

    return () => unsubscribePayments(); // Limpiar la suscripción de pagos
  }, [proposal]); // Este efecto depende solo de la propuesta
  
  const handleDecision = async (decision: 'approved' | 'rejected' | 'negotiation') => {
    if (!proposal) return;
    setIsProcessing(true);
    
    const updateData: any = {
        status: decision,
        patientDecisionDate: Timestamp.now(),
    };

    if (decision === 'negotiation') {
        const initial = parseFloat(initialOffer);
        const monthly = parseFloat(monthlyOffer);
        if (isNaN(initial) || isNaN(monthly) || initial <= 0 || monthly <= 0) {
            toast({ variant: 'destructive', title: 'Valores inválidos', description: 'Por favor, ingresa montos válidos para tu contra-oferta.' });
            setIsProcessing(false);
            return;
        }
        updateData.patientInitialOffer = initial;
        updateData.patientMonthlyOffer = monthly;
    }

    try {
        await updateDoc(doc(db, 'proposals', proposal.id), updateData);
        let toastMessage = '';
        if (decision === 'approved') toastMessage = 'Has aprobado el plan. ¡Siguiente paso: formalización!';
        if (decision === 'rejected') toastMessage = 'Has rechazado la propuesta.';
        if (decision === 'negotiation') toastMessage = 'Tu contra-oferta ha sido enviada al administrador para su revisión.';
        
        toast({ title: 'Decisión Registrada', description: toastMessage });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar tu decisión.' });
    } finally {
        setIsProcessing(false);
    }
  };

  const handleAcceptContract = async () => {
    if (!proposal) return;
    setIsProcessing(true);
    try {
        await updateDoc(doc(db, 'proposals', proposal.id), {
            contractAcceptedDate: Timestamp.now(),
        });
        toast({ title: 'Contrato Aceptado', description: 'Ahora puedes proceder a realizar el aporte inicial.' });
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar tu aceptación.' });
    } finally {
        setIsProcessing(false);
    }
  }


  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 20) setScrolledToEnd(true);
  };
  
  const handleDownloadPdf = () => {
      const element = document.getElementById('contract-to-print');
      if (!element) return;
      
      const opt = {
        margin:       0.5,
        filename:     `contrato-credisalud-${proposal?.patientName.replace(/\s+/g, '-')}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      
      html2pdf().from(element).set(opt).save();
  };

  const handleSendEmail = () => {
      if (!userProfile?.email) return;
      const subject = "Copia de tu Contrato de Adhesión - CrediSalud";
      const body = "Hola,\n\nAdjunto una copia de tu contrato de adhesión con CrediSalud.\n\n(Próximamente el PDF se adjuntará aquí automáticamente).";
      window.location.href = `mailto:${userProfile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };


  if (loading || authLoading) return <div className="flex justify-center items-center h-full p-10"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (!proposal) return <div className="space-y-8 max-w-4xl mx-auto"><JourneyStepper currentStep={1} /><Card className="text-center"><CardHeader><CardTitle>Sin presupuesto</CardTitle></CardHeader></Card></div>;
  
  const financials = calculateFinancials({
    doctorBudget: proposal.appointmentBudgetAmount,
    initialPercent: proposal.doctorMinimumUpfrontPercent,
    months: proposal.doctorSuggestedMonths,
  });

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <JourneyStepper currentStep={getStepFromProposal(proposal)} />

      {proposal.status === 'sent' && (
        <Card>
            <CardHeader>
                <CardTitle>Revisa y Responde a tu Propuesta</CardTitle>
                <CardDescription>Lee los detalles de tu plan de financiamiento y toma una decisión.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="p-4 bg-secondary rounded-lg grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Inicial Sugerida</p>
                        <p className="text-xl font-bold text-green-600">${financials.initialPayment.finalAmount.toFixed(2)}</p>
                    </div>
                     <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Cuota Mensual Sugerida</p>
                        <p className="text-xl font-bold">${financials.monthlyPayment.toFixed(2)} <span className="text-sm text-muted-foreground">x {proposal.doctorSuggestedMonths} meses</span></p>
                    </div>
                </div>

                <div className="border-t pt-6 space-y-4">
                     <h3 className="font-semibold flex items-center gap-2"><MessageSquareQuote className="h-5 w-5 text-amber-600"/> ¿No estás de acuerdo? Haz una contra-oferta</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="initial-offer">Tu Oferta de Inicial ($)</Label>
                            <Input id="initial-offer" type="number" placeholder="Ej: 300" value={initialOffer} onChange={e => setInitialOffer(e.target.value)} disabled={isProcessing} />
                        </div>
                         <div>
                            <Label htmlFor="monthly-offer">Tu Oferta Mensual ($)</Label>
                            <Input id="monthly-offer" type="number" placeholder="Ej: 100" value={monthlyOffer} onChange={e => setMonthlyOffer(e.target.value)} disabled={isProcessing} />
                        </div>
                     </div>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-2 justify-end">
                <Button variant="destructive" onClick={() => handleDecision('rejected')} disabled={isProcessing}>Rechazar Propuesta</Button>
                <Button variant="outline" onClick={() => handleDecision('negotiation')} disabled={isProcessing || !initialOffer || !monthlyOffer}>Enviar Contra-oferta</Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleDecision('approved')} disabled={isProcessing}>Aprobar y Continuar</Button>
            </CardFooter>
        </Card>
      )}

      {proposal.status === 'approved' && !proposal.contractAcceptedDate && (
        <Card>
            <CardHeader>
                <CardTitle>Paso 1 de 2: Formalización del Contrato</CardTitle>
                <CardDescription>Lee los términos y condiciones de tu plan. Puedes descargarlo o enviarlo a tu correo.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex gap-2 mb-4">
                    <Button variant="outline" onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4" /> Descargar PDF</Button>
                    <Button variant="outline" onClick={handleSendEmail}><Mail className="mr-2 h-4 w-4" /> Enviar a mi Correo</Button>
                </div>
                <div onScroll={handleScroll} className="h-96 overflow-y-scroll border rounded-md bg-gray-50">
                    {userProfile && <ContractContent proposal={proposal} patientName={`${userProfile.nombre} ${userProfile.apellido}`} />}
                </div>
                {!scrolledToEnd && (
                    <div className="text-center text-sm text-blue-600 font-semibold mt-4 p-2 bg-blue-50 rounded-lg flex items-center justify-center">
                       <Scroll className="h-4 w-4 mr-2 animate-bounce" /> Desliza hasta el final para poder aceptar.
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button onClick={handleAcceptContract} className="w-full bg-green-600 hover:bg-green-700" disabled={!scrolledToEnd || isProcessing}>
                    {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
                    He leído y acepto los términos
                </Button>
            </CardFooter>
        </Card>
      )}

      {proposal.contractAcceptedDate && <FinancingProgressBar proposal={proposal} payments={payments} />}
      
      {proposal.status === 'negotiation' && (
        <Card className="text-center border-amber-500 bg-amber-50/50">
            <CardHeader>
                <CardTitle className="text-amber-900">Contra-propuesta Enviada</CardTitle>
                <CardDescription className="text-amber-800">
                    Tu oferta ha sido enviada al equipo administrativo. Recibirás una notificación por correo con su respuesta.
                </CardDescription>
            </CardHeader>
        </Card>
      )}

      {proposal.status === 'approved' && proposal.contractAcceptedDate && (
         <Card>
            <CardHeader>
                <CardTitle>Paso 2 de 2: Realiza tu Aporte al Plan</CardTitle>
            </CardHeader>
            <CardContent>
                 <InitialPaymentManager proposal={proposal} />
            </CardContent>
        </Card>
      )}

    </div>
  );
}
