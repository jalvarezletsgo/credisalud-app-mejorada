'use client';

import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Download, Mail, FileText, Scroll, MessageSquareQuote } from 'lucide-react';
import { useEffect, useState, UIEvent, ChangeEvent } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit, doc, updateDoc, Timestamp, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal, Payment } from '@/types';
import JourneyStepper from '@/components/shared/JourneyStepper';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { calculateFinancials } from '@/features/finance/services/financialService';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Upload } from "lucide-react";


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
        <div id="contract-to-print" className="prose prose-sm max-w-none text-gray-700">
            <header className="flex justify-between items-center mb-8 not-prose"> 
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
            <h2 className="text-xl font-bold text-center">Contrato de Adhesión</h2>
            <p>Entre <strong>LA ADMINISTRADORA</strong> (CREDISALUD C.A.) y <strong>EL AFILIADO</strong> ({patientName}).</p>
            <p><strong>Primera: ...</strong></p>
            <p><strong>TERCERA: Del Plan de Financiamiento Aprobado.</strong> Se aprueba un plan por <strong>${financials.finalTotal.toFixed(2)} USD</strong> para <strong>{proposal.specialty}</strong>, a pagar en <strong>{proposal.doctorSuggestedMonths}</strong> cuotas de aprox. <strong>${financials.monthlyPayment.toFixed(2)} USD</strong> tras un pago inicial.</p>
            <p><strong>OCTAVA: De la Adjudicación.</strong> ...requiere un pago inicial del {proposal.doctorMinimumUpfrontPercent}% del P.V.P., equivalente a <strong>${financials.initialPayment.finalAmount.toFixed(2)}</strong>.</p>
            {/* Resto de las cláusulas... */}
        </div>
    );
};

// Componente de Gestión de Pagos
const InitialPaymentManager = ({ proposal }: { proposal: Proposal }) => {
    const { toast } = useToast();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [newPaymentAmount, setNewPaymentAmount] = useState('');
    const [paymentNotes, setPaymentNotes] = useState('');
    const [receiptFile, setReceiptFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!proposal?.id) { setLoading(false); return; }
        const paymentsQuery = query(collection(db, 'proposals', proposal.id, 'payments'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(paymentsQuery, (snapshot) => {
            setPayments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment)));
            setLoading(false);
        });
        return () => unsubscribe();
    }, [proposal.id]);

    const { adminFee, initialPayment: { finalAmount: initialPaymentRequired } } = calculateFinancials({
        doctorBudget: proposal.appointmentBudgetAmount,
        initialPercent: proposal.doctorMinimumUpfrontPercent,
        crediPulse: 0,
    });

    const totalRequired = initialPaymentRequired + adminFee;
    const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const balance = totalRequired - totalPaid;

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) setReceiptFile(e.target.files[0]);
    };

    const handleRegisterPayment = async () => {
        const amount = parseFloat(newPaymentAmount);
        if (isNaN(amount) || amount <= 0) {
            toast({ variant: 'destructive', title: 'Monto inválido' }); return;
        }
        if (amount > balance) {
            toast({ variant: 'destructive', title: 'Monto excede el saldo' }); return;
        }

        setIsSubmitting(true);
        try {
            // TODO: Subir `receiptFile` a Storage y obtener URL
            const paymentData: Omit<Payment, 'id'> = {
                amount, createdAt: Timestamp.now(), method: 'manual_admin',
                notes: paymentNotes, receiptUrl: '',
            };
            await addDoc(collection(db, 'proposals', proposal.id, 'payments'), paymentData);

            if ((totalPaid + amount) >= totalRequired) {
                await updateDoc(doc(db, 'proposals', proposal.id), {
                    status: 'active', planActivationDate: Timestamp.now(),
                });
                toast({ title: '¡Plan Activado!', description: 'El aporte inicial ha sido completado.' });
            } else {
                toast({ title: 'Aporte Registrado' });
            }
            setNewPaymentAmount(''); setPaymentNotes(''); setReceiptFile(null);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el pago.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6 mt-6">
             <div className="p-4 bg-secondary rounded-lg text-center">
                <p className="text-sm font-medium text-muted-foreground">Aporte al Plan Requerido</p>
                <p className="text-2xl font-bold">${initialPaymentRequired.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">+ Gastos Admin: ${adminFee.toFixed(2)}</p>
             </div>
             <div className="p-4 bg-yellow-50 rounded-lg text-center">
                <p className="text-sm font-medium text-yellow-800">Saldo Pendiente</p>
                <p className="text-2xl font-bold text-yellow-800">${balance.toFixed(2)}</p>
             </div>

            {balance > 0 && (
                <Card>
                    <CardHeader><CardTitle>Registrar Nuevo Aporte</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <Input type="number" placeholder="Monto a aportar" value={newPaymentAmount} onChange={(e) => setNewPaymentAmount(e.target.value)} disabled={isSubmitting} />
                        <Input type="text" placeholder="Notas o Nro. de Referencia (opcional)" value={paymentNotes} onChange={(e) => setPaymentNotes(e.target.value)} disabled={isSubmitting} />
                         <div>
                            <Label htmlFor="receipt-upload" className="block text-sm font-medium text-gray-700 mb-1">Adjuntar Recibo (opcional)</Label>
                            <Input id="receipt-upload" type="file" onChange={handleFileChange} disabled={isSubmitting} />
                        </div>
                    </CardContent>
                    <CardFooter>
                         <Button onClick={handleRegisterPayment} disabled={isSubmitting || !newPaymentAmount}>
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4 mr-2" />}
                            Registrar Aporte
                        </Button>
                    </CardFooter>
                </Card>
            )}

            <div>
                <h3 className="text-lg font-semibold mb-2">Historial de Aportes</h3>
                <div className="border rounded-lg max-h-72 overflow-y-auto">
                    <Table>
                        <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Notas</TableHead><TableHead className="text-right">Monto</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {loading ? <TableRow><TableCell colSpan={3} className="text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                            : payments.length === 0 ? <TableRow><TableCell colSpan={3} className="text-center py-8">No hay aportes.</TableCell></TableRow>
                            : payments.map(p => (
                                <TableRow key={p.id}>
                                    <TableCell>{p.createdAt.toDate().toLocaleDateString('es-VE')}</TableCell>
                                    <TableCell className="text-xs">{p.notes || '-'}</TableCell>
                                    <TableCell className="text-right font-medium">${p.amount.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
};


export default function MyPlanPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scrolledToEnd, setScrolledToEnd] = useState(false);

  const [initialOffer, setInitialOffer] = useState('');
  const [monthlyOffer, setMonthlyOffer] = useState('');


  useEffect(() => {
    if (authLoading || !user) { if (!user) setLoading(false); return; }
    const q = query(collection(db, 'proposals'), where('patientUid', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProposal(snapshot.empty ? null : { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Proposal);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user, authLoading]);
  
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
                <CardDescription>Lee los términos y condiciones de tu plan.</CardDescription>
            </CardHeader>
            <CardContent>
                <div onScroll={handleScroll} className="h-96 overflow-y-scroll border rounded-md p-6 bg-gray-50">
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

      {(proposal.status === 'active' || proposal.status === 'completed') && (
        <Card className="text-center">
            <CardHeader>
                <CardTitle className="text-green-600">¡Plan de Financiamiento Activo!</CardTitle>
                <CardDescription>Has completado el pago inicial. El próximo paso es gestionar el calendario de pagos mensuales.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-lg font-semibold">Próximamente: Calendario de Pagos</p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
