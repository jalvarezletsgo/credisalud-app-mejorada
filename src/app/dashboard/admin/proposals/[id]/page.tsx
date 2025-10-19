'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useParams, useRouter } from 'next/navigation';
import type { UserProfile } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, HeartPulse, Sparkles, TrendingDown, ArrowLeft, Send } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { sendProposalEmail } from '../../../admin/user-management/actions';

interface Proposal {
  id: string;
  appointmentId: string;
  patientName: string;
  patientUid: string;
  doctorName?: string;
  specialty?: string;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  createdAt: Timestamp;
  appointmentBudgetAmount?: number;
  doctorMinimumUpfrontPercent?: number;
  doctorSuggestedMonths?: number;
}

const CREDIPULSE_BENEFIT_THRESHOLD = 150;
const SERVICE_FEE_PERCENTAGE = 0.15; // 15%
const ADMIN_FEE_PERCENTAGE = 0.04; // 4%

export default function ProposalEditPage() {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { id } = params;

  useEffect(() => {
    if (typeof id !== 'string') {
      setError("ID de propuesta inválido.");
      setLoading(false);
      return;
    }

    const fetchProposalAndPatient = async () => {
      try {
        const proposalRef = doc(db, 'proposals', id);
        const proposalSnap = await getDoc(proposalRef);

        if (proposalSnap.exists()) {
          const proposalData = { id: proposalSnap.id, ...proposalSnap.data() } as Proposal;
          setProposal(proposalData);

          if (proposalData.patientUid) {
            const patientRef = doc(db, 'profiles', proposalData.patientUid);
            const patientSnap = await getDoc(patientRef);
            if (patientSnap.exists()) {
              setPatientProfile(patientSnap.data() as UserProfile);
            }
          }
        } else {
          setError("No se encontró la propuesta.");
        }
      } catch (err) {
        console.error("Error al cargar los datos:", err);
        setError("Hubo un error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    };

    fetchProposalAndPatient();
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (proposal) {
        const parsedValue = name === 'appointmentBudgetAmount' || name === 'doctorMinimumUpfrontPercent' || name === 'doctorSuggestedMonths' 
            ? parseFloat(value) || 0 
            : value;
        setProposal({ ...proposal, [name]: parsedValue });
    }
  };

  const handleSave = async (andSend: boolean = false) => {
    if (!proposal || !patientProfile) return;
    
    if (andSend) setIsSending(true);
    else setIsSaving(true);

    try {
      const proposalRef = doc(db, 'proposals', proposal.id);
      const dataToUpdate: any = {
        appointmentBudgetAmount: proposal.appointmentBudgetAmount || 0,
        doctorMinimumUpfrontPercent: proposal.doctorMinimumUpfrontPercent || 0,
        doctorSuggestedMonths: proposal.doctorSuggestedMonths || 0,
      };

      if (andSend) {
        dataToUpdate.status = 'sent';
      }

      await updateDoc(proposalRef, dataToUpdate);

      if (andSend) {
        const { finalTotal, adminFee } = calculateFinalAmount();
        const { finalAmount: initialPayment } = calculateInitialPayment();
        const amountToFinance = finalTotal - initialPayment;
        const monthlyPayment = proposal.doctorSuggestedMonths && proposal.doctorSuggestedMonths > 0 
            ? amountToFinance / proposal.doctorSuggestedMonths 
            : 0;

        const emailResult = await sendProposalEmail({
            patientEmail: patientProfile.email,
            patientName: proposal.patientName,
            totalAmount: finalTotal,
            initialPayment: initialPayment,
            amountToFinance: amountToFinance,
            suggestedMonths: proposal.doctorSuggestedMonths || 0,
            monthlyPayment: monthlyPayment,
            adminFee: adminFee, // Pasamos los gastos administrativos al correo
        });

        if (emailResult.success) {
            toast({
                title: "Propuesta Enviada",
                description: "El presupuesto ha sido guardado y enviado al cliente.",
            });
             setProposal(prev => prev ? { ...prev, status: 'sent' } : null);
        } else {
            throw new Error(emailResult.error || "No se pudo enviar el correo.");
        }

      } else {
         toast({
            title: "Propuesta Guardada",
            description: "Los detalles del presupuesto han sido actualizados.",
        });
      }

    } catch (err) {
      console.error("Error en la operación:", err);
      toast({
        variant: "destructive",
        title: "Error",
        description: `No se pudieron guardar los cambios. ${err instanceof Error ? err.message : ''}`,
      });
    } finally {
      setIsSaving(false);
      setIsSending(false);
    }
  };
  
  const calculateFinalAmount = () => {
    const doctorBudget = proposal?.appointmentBudgetAmount || 0;
    const serviceFee = doctorBudget * SERVICE_FEE_PERCENTAGE;
    const finalTotal = doctorBudget + serviceFee;
    const adminFee = finalTotal * ADMIN_FEE_PERCENTAGE;
    return { doctorBudget, serviceFee, finalTotal, adminFee };
  };

  const calculateInitialPayment = () => {
      const { finalTotal } = calculateFinalAmount();
      if (!finalTotal || !proposal?.doctorMinimumUpfrontPercent) return { regularAmount: 0, finalAmount: 0, hasBenefit: false };
      
      const initialPercent = proposal.doctorMinimumUpfrontPercent / 100;
      const regularAmount = finalTotal * initialPercent;
      let finalAmount = regularAmount;
      let hasBenefit = false;

      if (patientProfile && patientProfile.crediPulse >= CREDIPULSE_BENEFIT_THRESHOLD) {
          finalAmount *= 0.5; // Aplicar el 50% de descuento
          hasBenefit = true;
      }

      return { regularAmount, finalAmount, hasBenefit };
  };

  const { regularAmount: initialPaymentRegular, finalAmount: initialPaymentFinal, hasBenefit } = calculateInitialPayment();
  const { doctorBudget, serviceFee, finalTotal, adminFee } = calculateFinalAmount();
  const amountToFinance = finalTotal - initialPaymentFinal;
  const monthlyPayment = proposal?.doctorSuggestedMonths && proposal.doctorSuggestedMonths > 0 
    ? amountToFinance / proposal.doctorSuggestedMonths
    : 0;

  const isProcessing = isSaving || isSending;

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /> <p className="ml-4">Cargando datos de la propuesta...</p></div>;
  }

  if (error) {
    return <div className="p-8 text-destructive bg-destructive/10 rounded-lg">Error: {error}</div>;
  }

  if (!proposal) {
    return <div className="p-8">No hay datos para mostrar.</div>;
  }
  
  const formattedStatus: {[key: string]: string} = {
      draft: 'Borrador',
      sent: 'Enviada al Cliente',
      approved: 'Aprobada',
      rejected: 'Rechazada',
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center mb-6">
        <Button variant="outline" size="icon" className="mr-4" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
            <h1 className="text-2xl md:text-3xl font-bold">Editar Propuesta de Presupuesto</h1>
            <p className="text-muted-foreground">Define los términos financieros para el tratamiento del paciente.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Columna de Formulario */}
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Información General</CardTitle>
                    <CardDescription>Detalles de la cita y paciente asociados a esta propuesta.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                    <p><strong>Paciente:</strong> {proposal.patientName || patientProfile?.nombre || 'No disponible'}</p>
                    <p><strong>Doctor:</strong> {proposal.doctorName || 'No disponible'}</p>
                    <p><strong>Especialidad:</strong> {proposal.specialty || 'No especificada'}</p>
                    <p><strong>Fecha Creación:</strong> {format(proposal.createdAt.toDate(), "d MMM yyyy", { locale: es })}</p>
                    <p><strong>Estado:</strong> <span className="font-mono bg-secondary px-2 py-1 rounded text-secondary-foreground">{formattedStatus[proposal.status] || proposal.status}</span></p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Definir Presupuesto del Doctor</CardTitle>
                    <CardDescription>Introduce los montos y condiciones de financiamiento base.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="appointmentBudgetAmount">Monto del Presupuesto (para el Doctor) ($)</Label>
                        <Input id="appointmentBudgetAmount" name="appointmentBudgetAmount" type="number" placeholder="Ej: 1500" value={proposal.appointmentBudgetAmount || ''} onChange={handleInputChange} disabled={isProcessing} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="doctorMinimumUpfrontPercent">Porcentaje Inicial Mínimo (%)</Label>
                            <Input id="doctorMinimumUpfrontPercent" name="doctorMinimumUpfrontPercent" type="number" placeholder="Ej: 20" value={proposal.doctorMinimumUpfrontPercent || ''} onChange={handleInputChange} disabled={isProcessing}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="doctorSuggestedMonths">Meses de Financiación</Label>
                            <Input id="doctorSuggestedMonths" name="doctorSuggestedMonths" type="number" placeholder="Ej: 12" value={proposal.doctorSuggestedMonths || ''} onChange={handleInputChange} disabled={isProcessing}/>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex-col sm:flex-row items-center gap-4">
                    <Button onClick={() => handleSave(false)} disabled={isProcessing}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                    <Button onClick={() => handleSave(true)} disabled={isProcessing}>
                        {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        {isSending ? 'Enviando...' : 'Guardar y Enviar al Cliente'}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center sm:text-left">El cliente recibirá un correo con el monto final y su inicial requerida.</p>
                </CardFooter>
            </Card>
        </div>

        {/* Columna de Análisis */}
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Cálculo de Financiamiento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Presupuesto Doctor:</span> <span className="font-semibold">${doctorBudget.toFixed(2)}</span></div>
                    <div className="flex justify-between items-center"><span className="text-muted-foreground">Comisión Servicio (15%):</span> <span className="font-semibold">${serviceFee.toFixed(2)}</span></div>
                    <div className="flex justify-between items-center text-lg font-bold border-t pt-2 mt-2"><span className="text-foreground">Monto Final Cliente:</span> <span className="text-primary">${finalTotal.toFixed(2)}</span></div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center text-sm"><span className="text-muted-foreground">+ G. Adm (4%):</span> <span className="font-semibold">${adminFee.toFixed(2)}</span></div>
                      <p className="text-xs text-muted-foreground text-right">A pagar al formalizar.</p>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HeartPulse/> Análisis de Credi-Pulso</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm opacity-80">Puntuación del Paciente</p>
                    <p className="text-4xl font-bold">{patientProfile?.crediPulse ?? '...'}</p>
                    {patientProfile ? (
                        hasBenefit ? (
                             <div className="mt-4 flex items-start gap-3 bg-white/20 p-3 rounded-lg">
                                <Sparkles className="h-6 w-6 text-yellow-300 flex-shrink-0 mt-1" />
                                <div>
                                    <p className="font-bold">¡Beneficio Desbloqueado!</p>
                                    <p className="text-sm opacity-90">El paciente superó los {CREDIPULSE_BENEFIT_THRESHOLD} puntos. Puede abonar el 50% de la inicial para comenzar.</p>
                                </div>
                            </div>
                        ) : (
                             <div className="mt-4 flex items-start gap-3 bg-black/20 p-3 rounded-lg">
                                 <TrendingDown className="h-6 w-6 text-orange-300 flex-shrink-0 mt-1" />
                                <div>
                                    <p className="font-bold">A un paso del beneficio</p>
                                    <p className="text-sm opacity-90">Le faltan {Math.max(0, CREDIPULSE_BENEFIT_THRESHOLD - (patientProfile.crediPulse || 0))} puntos para desbloquear el descuento.</p>
                                </div>
                            </div>
                        )
                    ) : <p className="text-sm opacity-80 mt-2">Cargando perfil del paciente...</p>}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Resumen del Plan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Pago Inicial</p>
                        {hasBenefit && <p className="text-xs font-semibold text-green-700 line-through">(Regular: ${initialPaymentRegular.toFixed(2)})</p>}
                        <p className="text-3xl font-bold text-green-600">${initialPaymentFinal.toFixed(2)}</p>
                    </div>
                    <div className="border-t pt-4 space-y-2">
                        <p className="text-sm text-muted-foreground">Monto a Financiar</p>
                        <p className="text-xl font-bold">${amountToFinance.toFixed(2)}</p>
                    </div>
                    <div className="border-t pt-4 space-y-2">
                        <p className="text-sm text-muted-foreground">Cuota Mensual Sugerida</p>
                        <p className="text-xl font-bold">${monthlyPayment.toFixed(2)} <span className="text-sm text-muted-foreground font-normal">x {proposal?.doctorSuggestedMonths || 0} meses</span></p>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
