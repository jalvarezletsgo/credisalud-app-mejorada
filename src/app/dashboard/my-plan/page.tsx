'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, FileText, Scroll, MessageSquareQuote, Download, Mail, Clock } from 'lucide-react';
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

// Importación estática de html2pdf eliminada para permitir la exportación estática

const getStepFromProposal = (proposal: Proposal | null, payments: Payment[], adminFee: number, firstInstallment: number): number => {
    if (!proposal) return 1;

    const totalVerifiedPaid = payments.filter(p => p.status === 'verified').reduce((acc, p) => acc + p.amount, 0);
    const totalPendingPaid = payments.filter(p => p.status === 'pending').reduce((acc, p) => acc + p.amount, 0);
    const totalReported = totalVerifiedPaid + totalPendingPaid;

    const isContractAccepted = !!proposal.contractAcceptedDate;
    const isGAFullyVerified = totalVerifiedPaid >= adminFee;
    const isFirstInstallmentVerified = totalVerifiedPaid >= adminFee + firstInstallment;
    
    const isGAReported = totalReported >= adminFee;

    if (isFirstInstallmentVerified && proposal.status === 'active') return 5; // Plan Activo
    if (isGAFullyVerified) return 4; // Activación (Pagar 1ra Cuota)
    if (isContractAccepted && isGAReported) return 3; // Formalización (GA en verificación)
    if (isContractAccepted) return 3; // Formalización (Aceptar Contrato y Pagar GA)
    if (['sent', 'negotiation', 'approved'].includes(proposal.status)) return 2; // Presupuesto
    
    return 1; // Cita Médica
};


const ContractContent = ({ proposal, patientName }: { proposal: Proposal, patientName: string }) => {
    const formalizationDate = proposal.createdAt?.toDate().toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' }) || 'Fecha no disponible';
    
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
            
            <p>CREDISALUD C.A., UN BIENESTAR A TU ALCANCE, bajo este lema la Sociedad Mercantil CREDISALUD C.A. ofrece al pueblo venezolano una posibilidad adquisitiva mediante el sistema de compra programada. Dicho sistema consiste en incorporar personas, donde cada una puede adquirir derechos y obligaciones diferentes, según su voluntad y presupuesto, y beneficiarse de acuerdo a su libre elección. A continuación se enuncian las Condiciones Generales y Operativas que rigen UN BIENESTAR A TU ALCANCE, las cuales han sido escritas en términos comprensibles para evitar interpretaciones ajenas a lo aquí expresado, de ahí que la lectura y comprensión de las mismas sean una condición básica para que el solicitante tenga total conocimiento de sus derechos y responsabilidades de la administradora del plan. Forman parte de este acuerdo, por un lado CREDISALUD C.A. identificada como <strong>LA ADMINISTRADORA</strong>: y por el otro el solicitante identificado como <strong>EL AFILIADO</strong> ({patientName}).</p>

            <ol className="list-decimal space-y-4">
                 <li><strong>Primera: De la solicitud de inscripción.</strong> La solicitud de inscripción para formar parte del programa se realizará a través de LA ADMINISTRADORA o de una empresa autorizada por la misma para tal fin. Dicha inscripción tendrá un costo que será utilizado para sufragar exclusivamente honorarios de representación y gastos de divulgación. Por esta razón, el pago bajo este concepto no podrá ser reintegrado, luego de transcurrido el plazo establecido en la legislación vigente para la Defensa de las Personas en el Acceso a los Bienes y Servicios, contado a partir de la firma de la solicitud de inscripción y la aceptación de estas condiciones generales.</li>
                <li><strong>SEGUNDA: De la CIRUGÍA elegida son mencionadas en la solicitud de inscripción.</strong> El precio de dicha CIRUGÍA durante toda la vigencia del programa será el "Precio Indicado Por El Doctor Tratante" determinado o sugerido por el cliente o autorizado por la administradora, en adelante denominado por sus siglas P.V.P. Cada vez que estos modifiquen el P.V.P., LA ADMINISTRADORA automáticamente modificará el precio de referencia. Esta variación del P.V.P. será válida para EL AFILIADO sea o no "intervenido", durante todo el plan, hasta que adquiera la totalidad de los ( ) Factores Mínimos de Adquisición (FM.A.) establecidos en el mismo.</li>
                <li><strong>TERCERA: Del valor y de la adquisición del Factor Mínimo.</strong> El Factor Mínimo de Adquisición, en adelante denominado por sus siglas F.M.A., será la unidad de pago ordinaria que el programa prevé. El valor de cada F.M.A. equivale al 3,4113% del P.V.P., calculado al día de su efectivo pago; y está conformado por los siguientes conceptos: Aporte puro (2,8571%), Costo administrativo (0,40%), Fondo de reserva (0,14%), y Garantía de pago (0,0142%). EL AFILIADO se compromete a adquirir cada uno de los ( ) F.M.A. establecidos en el plan por adelantado, mensual e ininterrumpidamente, el día que LA ADMINISTRADORA establezca como fecha de vencimiento.</li>
                <li><strong>CUARTA: De la secuencia de la adquisición de los F. M. A. y de la duración del plan.</strong> La secuencia de adquisición será de un (1) F.M.A. cada mes, ininterrumpidamente durante todo el plan, con excepción de los meses sexto (6°) y duodécimo (12°), en los cuales se adquirirán dos (2) F.M.A. a la vez en cada uno de esos meses. Se considerará honrado el compromiso asumido por EL AFILIADO cuando éste demuestre haber cancelado a LA ADMINISTRADORA la totalidad de los F.M.A. previstos en el Plan.</li>
                <li><strong>Quinta: De la inexistencia de intereses y del atraso en la adquisición de los F. M. A.</strong> El plan no prevé el pago de intereses. El atraso se producirá si a la fecha de vencimiento EL AFILIADO no ha adquirido el o los F.M.A. correspondientes. Ante este incumplimiento, deberá cancelar un gravamen punitorio, equivalente al 5% mensual de cada F.M.A. en atraso. LA ADMINISTRADORA ofrecerá un descuento por pronto pago del 5% sobre el valor del F.M.A. si este es cancelado con más de tres (3) días de antelación a su fecha de vencimiento.</li>
                <li><strong>Sexta: Del seguro para emergencia.</strong> El porcentaje señalado bajo este concepto tiene como propósito asegurar al paciente para que en caso de presentarse una urgencia médica que no pueda ser tratada en la unidad quirúrgica contratada, se pueda accionar este seguro y pueda ser trasladado a un lugar donde cuenten con los equipos médicos necesarios.</li>
                <li><strong>SÉPTIMA: Se denomina "Adjudicatario"</strong> a EL AFILIADO cuando ha sido designado para recibir la orden para su intervención, siempre y cuando cumpla con los requisitos establecidos.</li>
                <li><strong>Octava: De las modalidades de adjudicación.</strong> Para ser designado "Adjudicatario", es requisito indispensable que EL AFILIADO esté al día en la adquisición de los F.M.A. y haya reunido el 50% de inicial.</li>
                <li><strong>Novena: De la carrera de abonos.</strong> Se contempla una modalidad de carrera de abonos, donde los miembros que abonen F.M.A. regresivos serán considerados para adjudicación.</li>
                <li><strong>Décima: Designación de la intervención médica.</strong> Una vez "Adjudicatario", LA ADMINISTRADORA exigirá una fianza u otra garantía por los F.M.A. en saldo.</li>
                <li><strong>Decimoprimera: De la transferencia.</strong> EL AFILIADO que se encuentre al día podrá transferir sus derechos, obligaciones y participación contractual a otra persona.</li>
                <li><strong>Decimosegunda: De la solvencia.</strong> Si EL AFILIADO decidiera no continuar, el reintegro de los F.M.A. sólo podrá ser efectuado al cierre de operaciones de su plan.</li>
                <li><strong>Decimotercera: De la garantía de pago.</strong> Se proveerá un medio de protección colectivo que cubre fallecimiento o incapacidad total y permanente del afiliado, bajo ciertas condiciones.</li>
                <li><strong>Decimocuarta: De la información.</strong> LA ADMINISTRADORA podrá contactar a EL AFILIADO a través de los distintos canales existentes para informar sobre el funcionamiento del plan.</li>
                <li><strong>Decimoquinta: De las condiciones.</strong> EL AFILIADO afirma conocer y aceptar el contenido de este contrato como las únicas condiciones válidas para el acuerdo comercial.</li>
                <li><strong>Decimosexta: De la Formalización y Activación del Plan.</strong> El plan se considerará <strong>Formalizado</strong> cuando EL AFILIADO haya cancelado la totalidad de los Gastos Administrativos. Este pago congela las condiciones del presupuesto. El plan se considerará <strong>Activado</strong> y se dará inicio al cronograma de pagos, cuando EL AFILIADO cancele el primer Factor Mínimo de Adquisición (F.M.A.) o primera cuota. La fecha de verificación de este primer pago de cuota se establecerá como la fecha de corte para los pagos subsiguientes.</li>
            </ol>
            <p>CREDISALUD C.A., A, manifiesta que ha reservado legalmente todos los derechos de divulgación de este contrato...</p>

            <div className="not-prose mt-12 pt-8 border-t-2 text-center text-xs text-gray-600">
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

    return () => unsubscribePayments();
  }, [proposal]);
  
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
  
  const handleDownloadPdf = async () => {
      const element = document.getElementById('contract-to-print');
      if (!element) return;
      
      // Importación dinámica para compatibilidad con exportación estática de Next.js
      const html2pdf = (await import('html2pdf.js')).default;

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

  const financials = calculateFinancials({
    doctorBudget: proposal?.appointmentBudgetAmount,
    voluntaryContributionPercent: proposal?.doctorMinimumUpfrontPercent,
    months: proposal?.doctorSuggestedMonths,
  });

  const currentStep = getStepFromProposal(proposal, payments, financials.adminFee, financials.monthlyPayment);

  if (!proposal) return <div className="space-y-8 max-w-4xl mx-auto"><JourneyStepper currentStep={1} /><Card className="text-center"><CardHeader><CardTitle>Sin presupuesto</CardTitle></CardHeader></Card></div>;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <JourneyStepper currentStep={currentStep} />

      {/* --- PASO 2: REVISIÓN DE LA PROPUESTA --- */}
      {currentStep === 2 && (
        <Card>
            <CardHeader>
                <CardTitle>Paso 2 de 5: Revisa y Responde a tu Propuesta</CardTitle>
                <CardDescription>Lee los detalles de tu plan de financiamiento y toma una decisión.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="p-4 bg-secondary rounded-lg grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Aporte p/ Activar</p>
                        <p className="text-xl font-bold text-green-600">${financials.activationContribution.toFixed(2)}</p>
                    </div>
                     <div className="space-y-1">
                        <p className="text-sm text-muted-foreground">Cuota Mensual Sugerida</p>
                        <p className="text-xl font-bold">${financials.monthlyPayment.toFixed(2)} <span className="text-sm text-muted-foreground">x {proposal.doctorSuggestedMonths} cuotas</span></p>
                    </div>
                </div>

                <div className="border-t pt-6 space-y-4">
                     <h3 className="font-semibold flex items-center gap-2"><MessageSquareQuote className="h-5 w-5 text-amber-600"/> ¿No estás de acuerdo? Haz una contra-oferta</h3>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="initial-offer">Tu Oferta de Aporte ($)</Label>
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

      {/* --- VISTA PARA LOS PASOS 3 Y SUPERIORES --- */}
      {currentStep >= 3 && (
        <>
            <FinancingProgressBar proposal={proposal} payments={payments} />
            
            {currentStep === 3 && (
                proposal.contractAcceptedDate ? (
                     <InitialPaymentManager proposal={proposal} payments={payments} />
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Paso 3 de 5: Formalización del Contrato</CardTitle>
                            <CardDescription>Lee los términos y condiciones. Al aceptar, podrás proceder a pagar los Gastos Administrativos.</CardDescription>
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
                )
            )}

            {currentStep >= 4 && (
                 <InitialPaymentManager proposal={proposal} payments={payments} />
            )}
        </>
      )}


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
    </div>
  );
}
