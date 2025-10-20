'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, DollarSign } from "lucide-react";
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
    finalTotal,
    adminFee,
    initialPayment: { finalAmount: initialPaymentRequired },
  } = calculateFinancials({
      doctorBudget: proposal.appointmentBudgetAmount,
      initialPercent: proposal.doctorMinimumUpfrontPercent,
      // No necesitamos crediPulse aquí porque ya estamos en la fase de pago, la decisión fue tomada.
  });

  const totalPaid = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = initialPaymentRequired - totalPaid;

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
      const paymentData = {
        amount,
        createdAt: Timestamp.fromDate(new Date()),
        method: 'manual_admin',
      };
      const paymentCollectionRef = collection(db, 'proposals', proposal.id, 'payments');
      await addDoc(paymentCollectionRef, paymentData);

      const newTotalPaid = totalPaid + amount;
      if (newTotalPaid >= initialPaymentRequired) {
        const proposalRef = doc(db, 'proposals', proposal.id);
        await updateDoc(proposalRef, {
          status: 'active',
          planActivationDate: Timestamp.fromDate(new Date()),
        });
        toast({ title: '¡Plan Activado!', description: 'El pago inicial ha sido completado.' });
      }
      else {
        toast({ title: 'Pago Registrado', description: `Se registró un abono de $${amount.toFixed(2)}.` });
      }
      setNewPaymentAmount('');
    } catch (error) {
      console.error("Error registrando el pago: ", error);
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el pago.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Paso 2 de 2: Realiza el Pago Inicial</CardTitle>
        <CardDescription>Registra los abonos del paciente para cubrir el monto inicial requerido.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                    <span className="font-medium">Pago Inicial Requerido</span>
                    <p className="text-xs text-muted-foreground">+ Gastos Admin (4%): ${adminFee.toFixed(2)}</p>
                </div>
              <span className="font-bold text-lg">${initialPaymentRequired.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <span className="font-medium text-green-700">Monto Pagado</span>
              <span className="font-bold text-lg text-green-700">${totalPaid.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg">
              <span className="font-medium text-yellow-800">Saldo Pendiente</span>
              <span className="font-bold text-lg text-yellow-800">${balance.toFixed(2)}</span>
            </div>
          </div>
          {balance > 0 && (
            <div className="mt-6 space-y-2">
              <p className="font-semibold">Registrar Nuevo Abono</p>
              <div className="flex space-x-2">
                <Input
                  type="number"
                  placeholder="Monto a abonar"
                  value={newPaymentAmount}
                  onChange={(e) => setNewPaymentAmount(e.target.value)}
                  disabled={isSubmitting}
                />
                <Button onClick={handleRegisterPayment} disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
                  Registrar
                </Button>
              </div>
            </div>
          )}
        </div>
        <div>
          <p className="font-semibold mb-2">Historial de Pagos</p>
          <div className="border rounded-lg h-64 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={2} className="text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                ) : payments.length === 0 ? (
                  <TableRow><TableCell colSpan={2} className="text-center text-gray-500">No hay pagos registrados.</TableCell></TableRow>
                ) : (
                  payments.map(payment => (
                    <TableRow key={payment.id}>
                      <TableCell>{(payment.createdAt as any)?.toDate().toLocaleDateString('es-VE')}</TableCell>
                      <TableCell className="text-right font-medium">${payment.amount.toFixed(2)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
