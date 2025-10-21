'use client';

import React, { useState, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, DollarSign, Upload, AlertTriangle } from "lucide-react";
import { useToast } from '@/components/ui/use-toast';
import { addDoc, collection, Timestamp, doc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, app } from '@/lib/firebase/config';
import type { Proposal } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { calculateFinancials } from '@/features/finance/services/financialService';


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
            toast({ variant: 'destructive', title: 'Error al registrar el pago', description: errorMessage });
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handleCopyCorsCommand = () => {
        const command = 'gsutil cors set cors.json gs://credisalud-agenda.appspot.com';
        navigator.clipboard.writeText(command);
        toast({
            title: 'Comando Copiado',
            description: 'Pega este comando en la terminal para configurar los permisos de Storage (CORS).',
        });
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
                {/* Botón de configuración de CORS */}
                <div className="mb-6 p-4 border border-dashed border-yellow-500 bg-yellow-50 rounded-lg">
                    <h4 className="font-bold flex items-center text-yellow-800"><AlertTriangle className="h-5 w-5 mr-2"/>Acción Requerida</h4>
                    <p className="text-sm text-yellow-700 mt-2">Si la subida de archivos falla por un error de CORS, haz clic en este botón y pega el comando copiado en la terminal para configurar los permisos del servidor.</p>
                    <Button onClick={handleCopyCorsCommand} variant="destructive" className="mt-3">
                        Configurar Permisos de Storage (CORS)
                    </Button>
                </div>
            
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
        </Card>
    );
}