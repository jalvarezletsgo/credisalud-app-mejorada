'use client';

import type { Proposal, Payment } from '@/types';
import { calculateFinancials } from '@/features/finance/services/financialService';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FinancingProgressBarProps {
  proposal: Proposal;
  payments: Payment[];
}

export default function FinancingProgressBar({ proposal, payments }: FinancingProgressBarProps) {
  // 1. Desestructurar cálculos financieros existentes
  const { finalTotal, adminFee, monthlyPayment } = calculateFinancials({
    doctorBudget: proposal.appointmentBudgetAmount,
    initialPercent: proposal.doctorMinimumUpfrontPercent,
    crediPulse: 0, // No necesitamos el beneficio aquí, solo el cálculo base
    months: proposal.doctorSuggestedMonths,
  });

  // 2. Lógica de cálculo específica para la barra de progreso
  const totalTreatmentCost = finalTotal; // El "Monto Final Cliente" es nuestro total a financiar en cuotas.
  const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);

  // Lógica de cascada: primero se cubren los gastos administrativos
  const adminFeeCovered = Math.min(totalPaid, adminFee);
  const amountAppliedToInstallments = Math.max(0, totalPaid - adminFee);
  
  const totalInstallments = proposal.doctorSuggestedMonths || 1; // Evitar división por cero
  const singleInstallmentValue = totalInstallments > 0 ? totalTreatmentCost / totalInstallments : totalTreatmentCost;

  const installmentsCovered = singleInstallmentValue > 0 ? Math.floor(amountAppliedToInstallments / singleInstallmentValue) : 0;
  
  const isAdminFeeFullyPaid = adminFeeCovered >= adminFee;


  return (
    <Card>
      <CardHeader>
        <CardTitle>Progreso de tu Plan de Financiamiento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        {/* Placeholder para la barra de progreso visual */}
        <div className="w-full h-10 bg-gray-200 rounded-lg flex items-center justify-center">
            <p className="text-sm font-semibold text-gray-500">[Aquí irá la barra de progreso visual]</p>
        </div>

        {/* Información textual de validación */}
        <div className="space-y-2 text-sm p-4 border rounded-lg bg-secondary/50">
            <h4 className="font-bold text-center mb-2">Datos para Validación (Paso 1)</h4>
            <p>Total Tratamiento (sin G.A.): ${totalTreatmentCost.toFixed(2)}</p>
            <p>Gastos Administrativos (G.A.): ${adminFee.toFixed(2)}</p>
            <p>Valor de 1 Cuota: ${singleInstallmentValue.toFixed(2)}</p>
            <p>Número Total de Cuotas: {totalInstallments}</p>
            <hr className="my-2"/>
            <p>Total Pagado por el Cliente: ${totalPaid.toFixed(2)}</p>
            <hr className="my-2"/>
            <div className={cn("flex items-center gap-2", isAdminFeeFullyPaid ? 'text-green-600' : 'text-amber-600')}>
                {isAdminFeeFullyPaid ? <CheckCircle className="h-5 w-5"/> : <ShieldCheck className="h-5 w-5"/>}
                <span>Gastos Administrativos Cubiertos: ${adminFeeCovered.toFixed(2)} de ${adminFee.toFixed(2)}</span>
            </div>
            <p>Monto aplicado a Cuotas: ${amountAppliedToInstallments.toFixed(2)}</p>
            <p>Cuotas Completas Cubiertas: <strong>{installmentsCovered}</strong> de {totalInstallments}</p>
        </div>

      </CardContent>
    </Card>
  );
}
