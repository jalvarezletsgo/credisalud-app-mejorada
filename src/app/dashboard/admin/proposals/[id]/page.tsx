'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, Timestamp, updateDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useParams, useRouter } from 'next/navigation';
import type { UserProfile } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Save, HeartPulse, Sparkles, TrendingDown, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface Proposal {
  id: string;
  appointmentId: string;
  patientName: string;
  patientUid: string;
  doctorName?: string;
  specialty?: string;
  status: 'draft' | 'approved' | 'rejected';
  createdAt: Timestamp;
  appointmentBudgetAmount?: number;
  doctorMinimumUpfrontPercent?: number;
  doctorSuggestedMonths?: number;
}

const CREDIPULSE_BENEFIT_THRESHOLD = 150;

export default function ProposalEditPage() {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [patientProfile, setPatientProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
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

  const handleSave = async () => {
    if (!proposal) return;
    setIsSaving(true);
    try {
      const proposalRef = doc(db, 'proposals', proposal.id);
      await updateDoc(proposalRef, {
        appointmentBudgetAmount: proposal.appointmentBudgetAmount || 0,
        doctorMinimumUpfrontPercent: proposal.doctorMinimumUpfrontPercent || 0,
        doctorSuggestedMonths: proposal.doctorSuggestedMonths || 0,
      });
      toast({
        title: "Propuesta Guardada",
        description: "Los detalles del presupuesto han sido actualizados.",
      });
    } catch (err) {
      console.error("Error al guardar la propuesta:", err);
      toast({
        variant: "destructive",
        title: "Error al guardar",
        description: "No se pudieron guardar los cambios.",
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const calculateInitialPayment = () => {
      if (!proposal?.appointmentBudgetAmount || !proposal?.doctorMinimumUpfrontPercent) return { amount: 0, hasBenefit: false };
      
      const initialPercent = proposal.doctorMinimumUpfrontPercent / 100;
      let initialPayment = proposal.appointmentBudgetAmount * initialPercent;
      let hasBenefit = false;

      if (patientProfile && patientProfile.crediPulse >= CREDIPULSE_BENEFIT_THRESHOLD) {
          initialPayment *= 0.5; // Aplicar el 50% de descuento
          hasBenefit = true;
      }

      return { amount: initialPayment, hasBenefit };
  };

  const { amount: initialPaymentAmount, hasBenefit } = calculateInitialPayment();

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /> <p className="ml-4">Cargando datos de la propuesta...</p></div>;
  }

  if (error) {
    return <div className="p-8 text-destructive bg-destructive/10 rounded-lg">Error: {error}</div>;
  }

  if (!proposal) {
    return <div className="p-8">No hay datos para mostrar.</div>;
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
                    <p><strong>Paciente:</strong> {proposal.patientName}</p>
                    <p><strong>Doctor:</strong> {proposal.doctorName || 'N/A'}</p>
                    <p><strong>Especialidad:</strong> {proposal.specialty || 'N/A'}</p>
                    <p><strong>Fecha Creación:</strong> {format(proposal.createdAt.toDate(), "d MMM yyyy", { locale: es })}</p>
                    <p><strong>Estado:</strong> <span className="font-mono bg-secondary px-2 py-1 rounded text-secondary-foreground">{proposal.status}</span></p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Definir Presupuesto</CardTitle>
                    <CardDescription>Introduce los montos y condiciones de financiamiento.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="appointmentBudgetAmount">Monto Total del Presupuesto ($)</Label>
                        <Input id="appointmentBudgetAmount" name="appointmentBudgetAmount" type="number" placeholder="Ej: 1500" value={proposal.appointmentBudgetAmount || ''} onChange={handleInputChange} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="doctorMinimumUpfrontPercent">Porcentaje Inicial Mínimo (%)</Label>
                            <Input id="doctorMinimumUpfrontPercent" name="doctorMinimumUpfrontPercent" type="number" placeholder="Ej: 20" value={proposal.doctorMinimumUpfrontPercent || ''} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="doctorSuggestedMonths">Meses de Financiación</Label>
                            <Input id="doctorSuggestedMonths" name="doctorSuggestedMonths" type="number" placeholder="Ej: 12" value={proposal.doctorSuggestedMonths || ''} onChange={handleInputChange} />
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                    </Button>
                </CardFooter>
            </Card>
        </div>

        {/* Columna de Análisis de Credi-Pulso */}
        <div className="space-y-6">
            <Card className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><HeartPulse/> Análisis de Credi-Pulso</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm opacity-80">Puntuación del Paciente</p>
                    <p className="text-4xl font-bold">{patientProfile?.crediPulse ?? 'N/A'}</p>
                    {patientProfile && (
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
                                    <p className="text-sm opacity-90">Le faltan {CREDIPULSE_BENEFIT_THRESHOLD - (patientProfile.crediPulse || 0)} puntos para desbloquear el descuento en la inicial.</p>
                                </div>
                            </div>
                        )
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Cálculo de Inicial</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Monto Inicial Regular</p>
                        <p className="text-lg font-semibold">${((proposal?.appointmentBudgetAmount || 0) * ((proposal?.doctorMinimumUpfrontPercent || 0) / 100)).toFixed(2)}</p>
                    </div>
                    <div className="mt-4 space-y-2 border-t pt-4">
                        <p className="text-sm text-muted-foreground">Monto Inicial con Beneficio Credi-Pulso</p>
                        <p className={`text-3xl font-bold ${hasBenefit ? 'text-green-600' : 'text-muted-foreground'}`}>
                           ${initialPaymentAmount.toFixed(2)}
                        </p>
                         {hasBenefit && <p className="text-xs text-green-700 font-semibold">(50% de descuento aplicado)</p>}
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
