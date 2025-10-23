'use client';

import type { Proposal, Payment } from '@/types';
import { calculateFinancials } from '@/features/finance/services/financialService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle, ShieldCheck, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FinancingProgressBarProps {
  proposal: Proposal;
  payments: Payment[];
}

export default function FinancingProgressBar({ proposal, payments }: FinancingProgressBarProps) {
  // 1. Desestructurar cálculos financieros
  const { finalTotal, adminFee, monthlyPayment, activationContribution } = calculateFinancials({
    doctorBudget: proposal.appointmentBudgetAmount,
    voluntaryContributionPercent: proposal.doctorMinimumUpfrontPercent,
    crediPulse: 0, // No es relevante para el cálculo total aquí
    months: proposal.doctorSuggestedMonths,
  });
  
  // 2. Lógica de cálculo para la barra
  const totalTreatmentCost = finalTotal;
  const totalPaid = payments.filter(p => p.status === 'verified').reduce((acc, p) => acc + p.amount, 0);

  const adminFeeCovered = Math.min(totalPaid, adminFee);
  const amountAppliedToInstallments = Math.max(0, totalPaid - adminFee);
  
  const totalInstallments = proposal.doctorSuggestedMonths || 1;
  const singleInstallmentValue = totalInstallments > 0 ? totalTreatmentCost / totalInstallments : 0;

  const installmentsCovered = singleInstallmentValue > 0 ? Math.floor(amountAppliedToInstallments / singleInstallmentValue) : 0;
  const percentageOfNextInstallment = singleInstallmentValue > 0 ? (amountAppliedToInstallments % singleInstallmentValue) / singleInstallmentValue * 100 : 0;

  const isAdminFeeFullyPaid = adminFeeCovered >= adminFee;
  
  // El objetivo es el monto inicial requerido para activar
  const activationGoalAmount = activationContribution;
  const activationGoalInInstallments = singleInstallmentValue > 0 ? (activationGoalAmount / singleInstallmentValue) : 0;
  
  const progressPercentage = totalTreatmentCost > 0 ? (amountAppliedToInstallments / totalTreatmentCost) * 100 : 0;


  return (
    <Card>
      <CardHeader>
        <CardTitle>Progreso de tu Plan de Financiamiento</CardTitle>
        <CardDescription>Visualiza tus aportes y cuánto te falta para alcanzar tus metas.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Barra de Progreso Visual */}
        <div className="space-y-2">
            <div className="relative h-6 w-full bg-gray-200 rounded-full flex overflow-hidden">
                {Array.from({ length: totalInstallments }).map((_, index) => {
                    let segmentBg = 'bg-gray-200';
                    if (index < installmentsCovered) {
                        segmentBg = 'bg-primary'; // Cuota completada
                    } else if (index === installmentsCovered && percentageOfNextInstallment > 0) {
                        // Cuota actual en progreso
                        segmentBg = 'bg-transparent'; // El fondo lo dará el gradiente
                    }

                    return (
                        <div key={index} className={cn("h-full flex-1 border-r border-white/50", segmentBg)}>
                           {index === installmentsCovered && percentageOfNextInstallment > 0 && (
                                <div className="h-full bg-primary rounded-r-full" style={{ width: `${percentageOfNextInstallment}%` }}></div>
                           )}
                        </div>
                    );
                })}
                {/* Marcador de Meta */}
                <div 
                    className="absolute top-0 bottom-0 flex flex-col items-center justify-center transition-all duration-500" 
                    style={{ left: `calc(${(activationGoalInInstallments / totalInstallments) * 100}% - 12px)` }}
                    title={`Meta: ${activationGoalInInstallments.toFixed(1)} cuotas`}
                >
                    <Trophy className="h-6 w-6 text-yellow-500 drop-shadow-lg" />
                    <div className="w-0.5 h-full bg-yellow-500/50"></div>
                </div>
            </div>
             <p className="text-sm text-center text-muted-foreground">Progreso: {installmentsCovered} de {totalInstallments} cuotas completadas.</p>
        </div>


        {/* Información textual de validación */}
        <div className="space-y-3 text-sm p-4 border rounded-lg bg-secondary/50">
            <h4 className="font-bold text-base mb-2">Desglose Financiero</h4>
            
            <div className={cn("flex items-center justify-between gap-2", isAdminFeeFullyPaid ? 'text-green-600' : 'text-amber-600')}>
                <div className="flex items-center gap-2">
                    {isAdminFeeFullyPaid ? <CheckCircle className="h-5 w-5"/> : <ShieldCheck className="h-5 w-5"/>}
                    <span className="font-semibold">Gastos Administrativos</span>
                </div>
                <span className="font-mono text-xs font-semibold">{isAdminFeeFullyPaid ? 'CUBIERTO' : 'PENDIENTE'}</span>
                <span>${adminFeeCovered.toFixed(2)} / ${adminFee.toFixed(2)}</span>
            </div>
            
             <div className="flex justify-between">
                <span className="text-muted-foreground">Total Aportado al Plan:</span>
                <span className="font-semibold">${totalPaid.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
                <span className="text-muted-foreground">Monto aplicado a Cuotas:</span>
                <span className="font-semibold">${amountAppliedToInstallments.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between pt-2 border-t">
                <span className="font-bold">Monto Total del Tratamiento:</span>
                <span className="font-bold text-primary">${totalTreatmentCost.toFixed(2)}</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
