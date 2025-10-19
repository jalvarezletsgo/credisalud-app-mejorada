

// --- Constantes Financieras Centralizadas ---
export const SERVICE_FEE_PERCENTAGE = 0.15; // 15% de comisión de servicio sobre presupuesto de tratamiento
export const ADMIN_FEE_PERCENTAGE = 0.04;   // 4% de gastos administrativos sobre el total
export const EARLY_PAYMENT_DISCOUNT_PERCENTAGE = 0.05; // 5% de descuento por pronto pago
export const CREDIPULSE_BENEFIT_THRESHOLD = 150; // Puntos necesarios para el beneficio en la inicial

// --- NUEVO: Constantes para Comisión de Consulta ---
export const DOCTOR_SHARE_DIRECT = 0.70; // 70% para el doctor si el cliente es directo
export const DOCTOR_SHARE_REFERRAL = 0.90; // 90% para el doctor si el cliente es referido por él
export const REFERRER_COMMISSION_ON_FEE = 0.20; // 20% de la comisión de CrediSalud va al referido

// --- Conceptos Pendientes de Definir ---
// - Lógica de Mora (intereses por pago tardío)
// - Wallet (billetera virtual para comisiones)
// - Comisión por generar consulta (el monto base de la consulta)
// - Comisión por generar un cierre de plan

// --- Interfaces de Datos ---

interface FinancialsInput {
    doctorBudget?: number;
    initialPercent?: number;
    crediPulse?: number;
    months?: number;
}

interface FinancialsOutput {
    doctorBudget: number;
    serviceFee: number;
    finalTotal: number;
    adminFee: number;
    initialPayment: {
        regularAmount: number;
        finalAmount: number;
        hasBenefit: boolean;
    };
    amountToFinance: number;
    monthlyPayment: number;
}

// --- NUEVO: Interfaces para Cálculo de Consulta ---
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


// --- Función de Cálculo Principal ---

/**
 * Calcula todos los valores financieros para una propuesta basándose en la lógica de negocio centralizada.
 * @param input - Objeto con los datos de entrada para el cálculo.
 * @returns Un objeto con todos los valores financieros calculados.
 */
export function calculateFinancials(input: FinancialsInput): FinancialsOutput {
    const doctorBudget = input.doctorBudget || 0;
    const initialPercent = input.initialPercent || 0;
    const crediPulse = input.crediPulse || 0;
    const months = input.months || 0;

    // 1. Calcular Monto Final para el Cliente
    const serviceFee = doctorBudget * SERVICE_FEE_PERCENTAGE;
    const finalTotal = doctorBudget + serviceFee;
    const adminFee = finalTotal * ADMIN_FEE_PERCENTAGE;

    // 2. Calcular Pago Inicial (con posible beneficio)
    const regularInitialAmount = finalTotal * (initialPercent / 100);
    const hasBenefit = crediPulse >= CREDIPULSE_BENEFIT_THRESHOLD;
    const finalInitialAmount = hasBenefit ? regularInitialAmount * 0.5 : regularInitialAmount;

    // 3. Calcular Monto a Financiar
    const amountToFinance = finalTotal - finalInitialAmount;

    // 4. Calcular Cuota Mensual
    const monthlyPayment = months > 0 ? amountToFinance / months : 0;

    return {
        doctorBudget,
        serviceFee,
        finalTotal,
        adminFee,
        initialPayment: {
            regularAmount: regularInitialAmount,
            finalAmount: finalInitialAmount,
            hasBenefit,
        },
        amountToFinance,
        monthlyPayment,
    };
}


/**
 * NUEVO: Calcula la distribución de ingresos para una consulta.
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
        doctorShare = consultationPrice * DOCTOR_SHARE_DIRECT; // El doctor mantiene su 70%
        const credisaludInitialShare = consultationPrice * (1 - DOCTOR_SHARE_DIRECT); // El 30% inicial de CrediSalud
        referrerShare = credisaludInitialShare * REFERRER_COMMISSION_ON_FEE; // El 20% de ese 30% va al referido
        credisaludShare = credisaludInitialShare - referrerShare; // El resto es para CrediSalud
    }

    return {
        total: consultationPrice,
        doctorShare,
        credisaludShare,
        referrerShare,
    };
}
