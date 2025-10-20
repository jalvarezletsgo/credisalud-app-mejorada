'use client';

import React, { useState, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, DollarSign } from "lucide-react";
import { useToast } from '@/components/ui/use-toast';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Proposal } from '@/types';
import { calculateFinancials } from '@/features/finance/services/financialService';

interface InitialPaymentManagerProps {
    proposal: Proposal;
}

export default function InitialPaymentManager({ proposal }: InitialPaymentManagerProps) {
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
    
    // El total a pagar para activar es la suma de la inicial + los gastos administrativos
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

        setIsProcessing(true);
        try {
            const paymentsCollection = collection(db, 'proposals', proposal.id, 'payments');
            await addDoc(paymentsCollection, {
                amount: paymentAmount,
                createdAt: Timestamp.now(),
                method: 'manual_admin',
                notes: `Registrado por administrador.`,
                // Aquí iría la lógica para subir el 'receipt' a Firebase Storage y guardar la URL
            });

            toast({ title: 'Aporte Registrado', description: 'El nuevo aporte ha sido añadido al plan.' });
            setAmount('');
            setReceipt(null);
        } catch (error) {
            console.error("Error al registrar el pago:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el aporte.' });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Gestionar Aporte al Plan</CardTitle>
                <CardDescription>
                    Registra los aportes del paciente para la activación de su plan de financiamiento.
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
                            <label htmlFor="amount" className="text-xs">Monto a Registrar ($)</label>
                            <Input id="amount" type="number" placeholder="Ej: 500.00" value={amount} onChange={(e) => setAmount(e.target.value)} disabled={isProcessing} />
                        </div>
                        <div className="space-y-1">
                             <label htmlFor="receipt" className="text-xs">Adjuntar Recibo (Opcional)</label>
                            <Input id="receipt" type="file" onChange={handleFileChange} disabled={isProcessing} />
                        </div>
                        <Button onClick={handleRegisterPayment} disabled={isProcessing} className="w-full sm:w-auto">
                            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
                            Registrar Aporte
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
