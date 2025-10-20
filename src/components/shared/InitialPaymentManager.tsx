'use client';

import React, { useState, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, DollarSign, Upload } from "lucide-react";
import { useToast } from '@/components/ui/use-toast';
import { addDoc, collection, Timestamp, doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { calculateFinancials } from '@/features/finance/services/financialService';
import { uploadPaymentReceipt } from '@/features/payments/actions';

interface InitialPaymentManagerProps {
    proposal: Proposal;
}

export default function InitialPaymentManager({ proposal }: InitialPaymentManagerProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [amount, setAmount] = useState('');
    const [receipt, setReceipt] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const financials = calculateFinancials({
        doctorBudget: proposal.appointmentBudgetAmount,
        initialPercent: proposal.doctorMinimumUpfrontPercent,
        crediPulse: 0, 
        months: proposal.doctorSuggestedMonths,
    });
    
    const totalRequiredToActivate = (financials.initialPayment.finalAmount + financials.adminFee);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setReceipt(e.target.files[0]);
        }
    };
    
    const handleRegisterPayment = async () => {
        const paymentAmount = parseFloat(amount);
        if (isNaN(paymentAmount) || paymentAmount <= 0) {
            toast({ variant: 'destructive', title: 'Monto inválido', description: 'Por favor, introduce un monto numérico válido.' });
            return;
        }
        if (!user) {
            toast({ variant: 'destructive', title: 'Error de Autenticación', description: 'No se pudo identificar al usuario. Por favor, recarga la página.' });
            return;
        }

        setIsProcessing(true);
        try {
            const paymentsCollection = collection(db, 'proposals', proposal.id, 'payments');
            const newPaymentRef = doc(paymentsCollection); 

            let receiptUrl = '';
            if (receipt) {
                const formData = new FormData();
                formData.append('receipt', receipt);
                // LLAMADA A LA SERVER ACTION
                const uploadResult = await uploadPaymentReceipt(user.uid, proposal.id, newPaymentRef.id, formData);

                if (!uploadResult.success || !uploadResult.url) {
                    throw new Error(uploadResult.error || 'La subida del archivo falló en el servidor.');
                }
                receiptUrl = uploadResult.url;
            }
            
            await setDoc(newPaymentRef, {
                amount: paymentAmount,
                createdAt: Timestamp.now(),
                method: 'transfer', 
                status: 'pending', 
                paidTo: 'credisalud',
                notes: 'Aporte inicial reportado por el paciente.',
                receiptUrl: receiptUrl,
            });

            toast({ title: 'Aporte Registrado para Verificación', description: 'Tu pago ha sido enviado y será verificado por un administrador.' });
            setAmount('');
            setReceipt(null);
            const receiptInput = document.getElementById('receipt-input');
            if (receiptInput) {
                (receiptInput as HTMLInputElement).value = '';
            }

        } catch (error) {
            console.error("Error al registrar el pago:", error);
            const errorMessage = error instanceof Error ? error.message : 'No se pudo registrar el aporte.';
            toast({ variant: 'destructive', title: 'Error', description: errorMessage });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestionar Aporte al Plan</CardTitle>
                <CardDescription>
                    Registra los aportes que has realizado para la activación de tu plan de financiamiento.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="p-4 bg-secondary rounded-lg space-y-2 text-center">
                    <p className="text-sm text-muted-foreground">Aporte Inicial Requerido</p>
                    <p className="text-3xl font-bold text-green-600">${financials.initialPayment.finalAmount.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground font-semibold">
                        + Gastos Administrativos: ${financials.adminFee.toFixed(2)}
                    </p>
                    <p className="text-lg font-bold">Saldo Pendiente para Activar: ${totalRequiredToActivate.toFixed(2)}</p>
                </div>
                 <div className="mt-6 space-y-4">
                    <h4 className="font-semibold">Registrar Nuevo Aporte</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                        <div className="space-y-1">
                            <label htmlFor="amount" className="text-xs">Monto Registrado</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="amount" type="number" placeholder="1863.00" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isProcessing} className="pl-8" />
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
            </CardContent>
             <CardFooter>
                 {/* Footer puede usarse para mostrar un historial de pagos en el futuro */}
            </CardFooter>
        </Card>
    );
}
