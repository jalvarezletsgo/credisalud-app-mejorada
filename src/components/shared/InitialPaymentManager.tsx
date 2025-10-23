'use client';

import React, { useState, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, DollarSign, Upload, Shield, Award, Clock } from "lucide-react";
import { useToast } from '@/components/ui/use-toast';
import { doc, setDoc, collection, Timestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, app } from '@/lib/firebase/config';
import type { Proposal, Payment } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { calculateFinancials } from '@/features/finance/services/financialService';


interface InitialPaymentManagerProps {
    proposal: Proposal;
    payments: Payment[];
}

export default function InitialPaymentManager({ proposal, payments }: InitialPaymentManagerProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [amount, setAmount] = useState('');
    const [receipt, setReceipt] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const financials = calculateFinancials({
        doctorBudget: proposal.appointmentBudgetAmount,
        voluntaryContributionPercent: proposal.doctorMinimumUpfrontPercent,
        months: proposal.doctorSuggestedMonths,
    });
    
    // --- LÓGICA DE PAGOS (VERIFICADOS Y PENDIENTES) ---
    const totalVerifiedPaid = payments.filter(p => p.status === 'verified').reduce((sum, p) => sum + p.amount, 0);
    const totalPendingPaid = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);
    const totalReportedPaid = totalVerifiedPaid + totalPendingPaid;

    const adminFeeGoal = financials.adminFee;
    const firstInstallmentGoal = financials.monthlyPayment;
    
    const isAdminFeePaid = totalVerifiedPaid >= adminFeeGoal;
    const isFirstInstallmentPaid = totalVerifiedPaid >= (adminFeeGoal + firstInstallmentGoal);
    
    // --- LÓGICA DE VISUALIZACIÓN DE METAS Y ESTADOS ---
    let currentGoalAmount = 0;
    let currentGoalDescription = "";
    let isCurrentGoalMetByPending = false;

    if (!isAdminFeePaid) {
        currentGoalAmount = adminFeeGoal - totalVerifiedPaid;
        currentGoalDescription = "Saldo Pendiente para Gastos Administrativos";
        if(totalReportedPaid >= adminFeeGoal) {
            isCurrentGoalMetByPending = true;
        }
    } else if (!isFirstInstallmentPaid) {
        currentGoalAmount = (adminFeeGoal + firstInstallmentGoal) - totalVerifiedPaid;
        currentGoalDescription = "Saldo Pendiente para Primera Cuota (Activación)";
        if(totalReportedPaid >= (adminFeeGoal + firstInstallmentGoal)) {
            isCurrentGoalMetByPending = true;
        }
    }
    
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setReceipt(e.target.files[0]);
        }
    };
    
    const handleRegisterPayment = async () => {
        const paymentAmount = parseFloat(amount);
        if (isNaN(paymentAmount) || paymentAmount <= 0) {
            toast({ variant: 'destructive', title: 'Monto inválido' });
            return;
        }
        if (!user) {
            toast({ variant: 'destructive', title: 'Error de Autenticación'});
            return;
        }

        setIsProcessing(true);
        try {
            const storage = getStorage(app);
            const paymentsCollection = collection(db, 'proposals', proposal.id, 'payments');
            const newPaymentRef = doc(paymentsCollection);

            let receiptUrl = '';
            if (receipt) {
                const filePath = `payment_proofs/${user.uid}/${proposal.id}/${newPaymentRef.id}-${receipt.name}`;
                const storageRef = ref(storage, filePath);
                const uploadResult = await uploadBytes(storageRef, receipt);
                receiptUrl = await getDownloadURL(uploadResult.ref);
            }
            
            await setDoc(newPaymentRef, {
                amount: paymentAmount,
                createdAt: Timestamp.now(),
                method: 'transfer', 
                status: 'pending', 
                paidTo: 'credisalud',
                notes: 'Aporte para activación de plan reportado por el paciente.',
                receiptUrl: receiptUrl,
            });

            toast({ title: 'Aporte Registrado para Verificación'});
            setAmount('');
            setReceipt(null);
            const receiptInput = document.getElementById('receipt-input');
            if (receiptInput) (receiptInput as HTMLInputElement).value = '';

        } catch (error) {
            console.error("Error al registrar el pago:", error);
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido.';
            toast({ variant: 'destructive', title: 'Error al registrar el pago', description: errorMessage });
        } finally {
            setIsProcessing(false);
        }
    };

    const cardTitle = !isAdminFeePaid ? "Paso 3 de 5: Formaliza tu Plan" : "Paso 4 de 5: Activa tu Plan";
    const cardDescription = !isAdminFeePaid 
        ? "Realiza el pago de los Gastos Administrativos para congelar las condiciones de tu presupuesto."
        : "Realiza el pago de tu primera cuota para activar el cronograma de pagos y dar inicio oficial a tu plan.";

    return (
        <Card>
            <CardHeader>
                <CardTitle>{cardTitle}</CardTitle>
                <CardDescription>{cardDescription}</CardDescription>
            </CardHeader>
            <CardContent>
                {isFirstInstallmentPaid ? (
                    <div className="p-6 bg-green-50 text-green-800 rounded-lg text-center">
                        <Award className="mx-auto h-12 w-12 text-green-600" />
                        <h3 className="text-xl font-bold mt-4">¡Plan Activado!</h3>
                        <p>Has completado todos los pasos iniciales. Tu plan de financiamiento está oficialmente activo.</p>
                    </div>
                ) : isCurrentGoalMetByPending ? (
                    <div className="p-6 bg-amber-50 text-amber-800 rounded-lg text-center">
                        <Clock className="mx-auto h-12 w-12 text-amber-600 animate-pulse" />
                        <h3 className="text-xl font-bold mt-4">Verificación Pendiente</h3>
                        <p>Hemos recibido tu reporte de aporte. Nuestro equipo lo verificará en las próximas 24 horas. Te notificaremos por correo una vez aprobado para que continúes al siguiente paso.</p>
                    </div>
                ) : (
                    <>
                        <div className="p-4 bg-secondary rounded-lg space-y-2 text-center">
                            <p className="text-muted-foreground">{currentGoalDescription}</p>
                            <p className="text-2xl font-bold">${currentGoalAmount.toFixed(2)}</p>
                        </div>
                        <div className="mt-6 space-y-4">
                            <h4 className="font-semibold">Registrar Nuevo Aporte</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                                <div className="space-y-1">
                                    <label htmlFor="amount" className="text-xs">Monto Registrado</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input id="amount" type="number" placeholder="Ej: 138.00" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isProcessing} className="pl-8" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label htmlFor="receipt-input" className="text-xs">Adjuntar Recibo (Opcional)</label>
                                    <Input id="receipt-input" type="file" onChange={handleFileChange} disabled={isProcessing} />
                                </div>
                                <Button onClick={handleRegisterPayment} disabled={isProcessing || !amount} className="w-full sm:w-auto">
                                    {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                                    Reportar Aporte
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
