
// --- Constantes Financieras Centralizadas ---
export const SERVICE_FEE_PERCENTAGE = 0.15; // 15% de comisión de servicio
export const ADMIN_FEE_PERCENTAGE = 0.04;   // 4% de gastos administrativos sobre el total
export const EARLY_PAYMENT_DISCOUNT_PERCENTAGE = 0.05; // 5% de descuento por pronto pago
export const CREDIPULSE_BENEFIT_THRESHOLD = 150; // Puntos necesarios para el beneficio en la inicial

// --- Conceptos Pendientes de Definir ---
// - Lógica de Mora (intereses por pago tardío)
// - Wallet (billetera virtual para comisiones)
// - Comisión por generar consulta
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
