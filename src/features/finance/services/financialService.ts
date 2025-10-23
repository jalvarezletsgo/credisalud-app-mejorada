import { isAfter, isBefore, subDays, differenceInDays } from 'date-fns';

// --- Constantes Financieras Centralizadas ---
export const SERVICE_FEE_PERCENTAGE = 0.15; // 15% de comisión de servicio sobre presupuesto de tratamiento
export const ADMIN_FEE_PERCENTAGE = 0.04;   // 4% de gastos administrativos sobre el total
export const CREDIPULSE_BENEFIT_THRESHOLD = 150; // Puntos necesarios para el beneficio en la inicial
export const ADMIN_FEE_REFERRER_COMMISSION = 0.10; // 10% de comisión para el referido sobre el gasto administrativo.

// --- NUEVO: Constantes para Liquidación de Pagos ---
export const DOCTOR_SHARE_PERCENTAGE = 0.85; // 85% del ingreso del plan para el doctor
export const CREDISALUD_SHARE_PERCENTAGE = 0.15; // 15% del ingreso del plan para CrediSalud
export const EARLY_PAYMENT_DISCOUNT_PERCENTAGE = 0.05; // 5% de descuento por pronto pago
export const LATE_FEE_PERCENTAGE = 0.03; // 3% de recargo por mora
export const EARLY_PAYMENT_WINDOW_DAYS = 3; // Días antes del vencimiento para aplicar descuento

// --- Constantes para Comisión de Consulta ---
export const DOCTOR_SHARE_DIRECT = 0.70; // 70% para el doctor si el cliente es directo
export const DOCTOR_SHARE_REFERRAL = 0.90; // 90% para el doctor si el cliente es referido por él
export const REFERRER_COMMISSION_ON_FEE = 0.20; // 20% de la comisión de CrediSalud va al referido

// --- NUEVO: Constantes para Vital-Express ---
export const VITAL_EXPRESS_LEVELS = [
    { crediPulseMin: 0, creditLimit: 0 },
    { crediPulseMin: 100, creditLimit: 40 },
    { crediPulseMin: 250, creditLimit: 80 },
    { crediPulseMin: 500, creditLimit: 120 },
    { crediPulseMin: 1000, creditLimit: 200 },
];
export const VITAL_EXPRESS_REPAYMENT_DAYS = 15;


// --- Interfaces de Datos ---

interface FinancialsInput {
    doctorBudget?: number;
    initialPercent?: number;
    crediPulse?: number;
    months?: number; // Ahora representa el número de CUOTAS
}

interface FinancialsOutput {
    doctorBudget: number;
    serviceFee: number;
    finalTotal: number;
    adminFee: number;
    adminFeeReferrerCommission: number; 
    initialPayment: {
        regularAmount: number;
        finalAmount: number; // Este es el "Aporte para Activar"
        hasBenefit: boolean;
    };
    amountToFinance: number;
    monthlyPayment: number;
    realPlanDurationInMonths: number; // NUEVO: La duración real del plan en meses
}

export type ReferralType = 'direct' | 'doctor' | 'vendor_or_patient';

interface ConsultationFeeInput {
    consultationPrice: number;
    referralType: ReferralType;
}

interface ConsultationFeeOutput {
    total: number;
    doctorShare: number;
    credisaludShare: number;
    referrerShare: number;
}

interface ProcessedPaymentInput {
    baseAmount: number;
    paymentDate: Date;
    dueDate: Date;
}

interface ProcessedPaymentOutput {
    originalAmount: number;
    discountApplied: number;
    lateFeeApplied: number;
    finalAmount: number;
    doctorShare: number;
    credisaludShare: number;
    status: 'early' | 'on_time' | 'late';
}


// --- Funciones de Cálculo ---

/**
 * Calcula la duración real en meses de un plan de X cuotas,
 * aplicando la regla de doble cuota en los meses 6 y 12.
 * @param totalInstallments Número total de cuotas del plan.
 * @returns El número de meses que tomará pagar el plan.
 */
function calculateRealPlanDuration(totalInstallments: number): number {
    if (totalInstallments <= 0) return 0;

    let months = 0;
    let installmentsPaid = 0;

    while (installmentsPaid < totalInstallments) {
        months++;
        if (months === 6 || months === 12) {
            installmentsPaid += 2;
        } else {
            installmentsPaid += 1;
        }
    }
    return months;
}

/**
 * Calcula todos los valores financieros para una propuesta basándose en la lógica de negocio centralizada.
 * @param input - Objeto con los datos de entrada para el cálculo.
 * @returns Un objeto con todos los valores financieros calculados.
 */
export function calculateFinancials(input: FinancialsInput): FinancialsOutput {
    const doctorBudget = input.doctorBudget || 0;
    const initialPercent = input.initialPercent || 0;
    const crediPulse = input.crediPulse || 0;
    const totalInstallments = input.months || 0; // 'months' ahora es el número de cuotas

    const serviceFee = doctorBudget * SERVICE_FEE_PERCENTAGE;
    const finalTotal = doctorBudget + serviceFee;
    const adminFee = finalTotal * ADMIN_FEE_PERCENTAGE;
    const adminFeeReferrerCommission = adminFee * ADMIN_FEE_REFERRER_COMMISSION;

    const regularInitialAmount = finalTotal * (initialPercent / 100);
    const hasBenefit = crediPulse >= CREDIPULSE_BENEFIT_THRESHOLD;
    const finalInitialAmount = hasBenefit ? regularInitialAmount * 0.5 : regularInitialAmount;
    
    const amountToFinance = finalTotal; 
    
    const monthlyPayment = totalInstallments > 0 ? amountToFinance / totalInstallments : 0;
    const realPlanDurationInMonths = calculateRealPlanDuration(totalInstallments);

    return {
        doctorBudget,
        serviceFee,
        finalTotal,
        adminFee,
        adminFeeReferrerCommission,
        initialPayment: {
            regularAmount: regularInitialAmount,
            finalAmount: finalInitialAmount,
            hasBenefit,
        },
        amountToFinance,
        monthlyPayment,
        realPlanDurationInMonths,
    };
}

/**
 * Calcula la distribución de ingresos para una consulta.
 * @param input - Objeto con el precio de la consulta y el tipo de referido.
 * @returns La distribución del dinero para cada parte.
 */
export function calculateConsultationFees(input: ConsultationFeeInput): ConsultationFeeOutput {
    const { consultationPrice, referralType } = input;
    let doctorShare = 0;
    let credisaludShare = 0;
    let referrerShare = 0;

    if (referralType === 'direct') {
        doctorShare = consultationPrice * DOCTOR_SHARE_DIRECT;
        credisaludShare = consultationPrice * (1 - DOCTOR_SHARE_DIRECT);
    } else if (referralType === 'doctor') {
        doctorShare = consultationPrice * DOCTOR_SHARE_REFERRAL;
        credisaludShare = consultationPrice * (1 - DOCTOR_SHARE_REFERRAL);
    } else if (referralType === 'vendor_or_patient') {
        doctorShare = consultationPrice * DOCTOR_SHARE_DIRECT;
        const credisaludInitialShare = consultationPrice * (1 - DOCTOR_SHARE_DIRECT);
        referrerShare = credisaludInitialShare * REFERRER_COMMISSION_ON_FEE;
        credisaludShare = credisaludInitialShare - referrerShare;
    }

    return {
        total: consultationPrice,
        doctorShare,
        credisaludShare,
        referrerShare,
    };
}

/**
 * Procesa un pago (cuota o abono), aplicando descuentos por pronto pago o cargos por mora.
 * Luego, calcula el desglose 85/15 sobre el monto final.
 * @param input - Objeto con el monto base, fecha de pago y fecha de vencimiento.
 * @returns Un objeto con el desglose completo del pago procesado.
 */
export function calculateProcessedPayment(input: ProcessedPaymentInput): ProcessedPaymentOutput {
    const { baseAmount, paymentDate, dueDate } = input;
    
    let finalAmount = baseAmount;
    let discountApplied = 0;
    let lateFeeApplied = 0;
    let status: 'early' | 'on_time' | 'late' = 'on_time';
    
    const earlyPaymentThresholdDate = subDays(dueDate, EARLY_PAYMENT_WINDOW_DAYS);

    if (isBefore(paymentDate, earlyPaymentThresholdDate)) {
        status = 'early';
        discountApplied = baseAmount * EARLY_PAYMENT_DISCOUNT_PERCENTAGE;
        finalAmount = baseAmount - discountApplied;
    } else if (isAfter(paymentDate, dueDate)) {
        status = 'late';
        lateFeeApplied = baseAmount * LATE_FEE_PERCENTAGE;
        finalAmount = baseAmount + lateFeeApplied;
    }

    const doctorShare = finalAmount * DOCTOR_SHARE_PERCENTAGE;
    const credisaludShare = finalAmount * CREDISALUD_SHARE_PERCENTAGE;

    return {
        originalAmount: baseAmount,
        discountApplied,
        lateFeeApplied,
        finalAmount,
        doctorShare,
        credisaludShare,
        status,
    };
}

/**
 * Determina la línea de crédito de Vital-Express que corresponde a un usuario según su Credi-Pulso.
 * @param crediPulse El puntaje de Credi-Pulso del usuario.
 * @returns El monto de la línea de crédito.
 */
export function getVitalExpressCreditLine(crediPulse: number): number {
    let creditLimit = 0;
    for (const level of [...VITAL_EXPRESS_LEVELS].reverse()) {
        if (crediPulse >= level.crediPulseMin) {
            creditLimit = level.creditLimit;
            break;
        }
    }
    return creditLimit;
}
