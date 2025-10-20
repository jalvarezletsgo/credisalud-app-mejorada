'use client';

import { useState, useEffect, ChangeEvent } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, DollarSign, Upload } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { db } from '@/lib/firebase/config';
import { collection, addDoc, onSnapshot, query, orderBy, Timestamp, doc, updateDoc } from 'firebase/firestore';
import type { Proposal, Payment } from '@/types';
import { calculateFinancials } from '@/features/finance/services/financialService';


interface InitialPaymentManagerProps {
  proposal: Proposal;
}

export default function InitialPaymentManager({ proposal }: InitialPaymentManagerProps) {
  const { toast } = useToast();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [newPaymentAmount, setNewPaymentAmount] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!proposal?.id) {
        setLoading(false);
        return;
    }
    const paymentsQuery = query(collection(db, 'proposals', proposal.id, 'payments'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(paymentsQuery, (snapshot) => {
      const paymentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
      setPayments(paymentsData);
      setLoading(false);
    }, (error) => {
        console.error("Error en el listener de pagos: ", error);
        setLoading(false);
    });
    return () => unsubscribe();
  }, [proposal.id]);

  const {
    adminFee,
    initialPayment: { finalAmount: initialPaymentRequired },
  } = calculateFinancials({
      doctorBudget: proposal.appointmentBudgetAmount,
      initialPercent: proposal.doctorMinimumUpfrontPercent,
      crediPulse: 0, // No aplicamos beneficio aquí, solo calculamos el total.
  });

  const totalRequired = initialPaymentRequired + adminFee;
  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = totalRequired - totalPaid;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
    }
  };

  const handleRegisterPayment = async () => {
    const amount = parseFloat(newPaymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({ variant: 'destructive', title: 'Monto inválido', description: 'Ingresa un número positivo.' });
      return;
    }
    if (amount > balance) {
        toast({ variant: 'destructive', title: 'Monto excede el saldo', description: `El monto no puede ser mayor al saldo pendiente de $${balance.toFixed(2)}.` });
        return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Implementar la subida del archivo `receiptFile` a Firebase Storage
      // y obtener la URL para guardarla en el documento del pago.
      
      const paymentData: Omit<Payment, 'id'> = {
        amount,
        createdAt: Timestamp.now(),
        method: 'manual_admin',
        notes: paymentNotes,
        receiptUrl: '', // URL del recibo subido
      };

      const paymentCollectionRef = collection(db, 'proposals', proposal.id, 'payments');
      await addDoc(paymentCollectionRef, paymentData);

      const newTotalPaid = totalPaid + amount;
      if (newTotalPaid >= totalRequired) {
        const proposalRef = doc(db, 'proposals', proposal.id);
        await updateDoc(proposalRef, {
          status: 'active',
          planActivationDate: Timestamp.now(),
        });
        toast({ title: '¡Plan Activado!', description: 'El aporte inicial ha sido completado.' });
      }
      else {
        toast({ title: 'Aporte Registrado', description: `Se registró un abono de $${amount.toFixed(2)}.` });
      }
      // Resetear formulario
      setNewPaymentAmount('');
      setPaymentNotes('');
      setReceiptFile(null);

    } catch (error) {
      console.error("Error registrando el pago: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el pago.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
        {/* Resumen Financiero */}
        <div className="grid md:grid-cols-3 gap-4">
             <div className="p-4 bg-gray-100 rounded-lg text-center">
                <p className="text-sm font-medium text-gray-600">Total Requerido</p>
                <p className="text-2xl font-bold text-gray-900">${totalRequired.toFixed(2)}</p>
                <p className="text-xs text-gray-500">Aporte Inicial + G. Admin</p>
             </div>
             <div className="p-4 bg-green-50 rounded-lg text-center">
                <p className="text-sm font-medium text-green-700">Total Aportado</p>
                <p className="text-2xl font-bold text-green-700">${totalPaid.toFixed(2)}</p>
             </div>
             <div className="p-4 bg-yellow-50 rounded-lg text-center">
                <p className="text-sm font-medium text-yellow-800">Saldo Pendiente</p>
                <p className="text-2xl font-bold text-yellow-800">${balance.toFixed(2)}</p>
             </div>
        </div>

        {/* Formulario de Registro si hay saldo pendiente */}
        {balance > 0 && (
            <Card>
                <CardHeader><CardTitle>Registrar Nuevo Aporte</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex space-x-4">
                        <Input
                            type="number"
                            placeholder="Monto a aportar"
                            value={newPaymentAmount}
                            onChange={(e) => setNewPaymentAmount(e.target.value)}
                            disabled={isSubmitting}
                            className="flex-1"
                        />
                         <Button onClick={handleRegisterPayment} disabled={isSubmitting || !newPaymentAmount} className="flex-shrink-0">
                            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4 mr-2" />}
                            Registrar
                        </Button>
                    </div>
                     <Input
                        type="text"
                        placeholder="Notas o Nro. de Referencia (opcional)"
                        value={paymentNotes}
                        onChange={(e) => setPaymentNotes(e.target.value)}
                        disabled={isSubmitting}
                    />
                    <div>
                        <label htmlFor="receipt-upload" className="block text-sm font-medium text-gray-700 mb-1">Adjuntar Recibo (opcional)</label>
                        <Input 
                            id="receipt-upload" 
                            type="file" 
                            onChange={handleFileChange}
                            disabled={isSubmitting} 
                            className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                        />
                        {receiptFile && <p className="text-xs text-muted-foreground mt-1">Archivo seleccionado: {receiptFile.name}</p>}
                    </div>
                </CardContent>
            </Card>
        )}

        {/* Historial de Pagos */}
        <div>
            <h3 className="text-lg font-semibold mb-2">Historial de Aportes</h3>
            <div className="border rounded-lg max-h-72 overflow-y-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Notas</TableHead>
                            <TableHead className="text-right">Monto</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={3} className="text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                        ) : payments.length === 0 ? (
                            <TableRow><TableCell colSpan={3} className="text-center text-gray-500 py-8">No hay aportes registrados.</TableCell></TableRow>
                        ) : (
                            payments.map(payment => (
                                <TableRow key={payment.id}>
                                    <TableCell>{(payment.createdAt as any)?.toDate().toLocaleDateString('es-VE')}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{payment.notes || '-'}</TableCell>
                                    <TableCell className="text-right font-medium">${payment.amount.toFixed(2)}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    </div>
  );
}
