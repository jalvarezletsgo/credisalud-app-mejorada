'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { Appointment } from '@/types';
import { useDashboard } from '@/context/DashboardContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Users, CreditCard, TrendingUp, HeartPulse, Loader2 } from "lucide-react";
import { calculateConsultationFees, ReferralType } from '@/features/finance/services/financialService';

interface FinancialMetrics {
    totalRevenue: number;
    accountsPayableDoctors: number;
    netRevenueCrediSalud: number;
    commissionsVendors: number;
    completedAppointments: number;
}

const StatCard = ({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
        </CardContent>
    </Card>
);

export default function FinancialDashboardPage() {
  const { viewRole } = useDashboard();
  const [metrics, setMetrics] = useState<FinancialMetrics>({
      totalRevenue: 0,
      accountsPayableDoctors: 0,
      netRevenueCrediSalud: 0,
      commissionsVendors: 0,
      completedAppointments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'appointments'),
      // Por ahora, calculamos sobre citas 'completada' y 'confirmada' para tener datos
      where('status', 'in', ['completada', 'confirmada', 'paid_at_clinic'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        let totalRevenue = 0;
        let accountsPayableDoctors = 0;
        let netRevenueCrediSalud = 0;
        let commissionsVendors = 0;
        const completedAppointments = snapshot.size;

        snapshot.forEach(doc => {
            const appointment = doc.data() as Appointment;
            const price = appointment.consultationPrice || 0;
            totalRevenue += price;

            // Asumimos 'direct' por defecto, esto necesitará lógica de referidos real
            const referralType: ReferralType = 'direct'; 
            const fees = calculateConsultationFees({
                consultationPrice: price,
                referralType: referralType
            });
            
            accountsPayableDoctors += fees.doctorShare;
            netRevenueCrediSalud += fees.credisaludShare;
            commissionsVendors += fees.referrerShare;
        });

        setMetrics({
            totalRevenue,
            accountsPayableDoctors,
            netRevenueCrediSalud,
            commissionsVendors,
            completedAppointments
        });
        setLoading(false);
    }, (error) => {
        console.error("Error fetching financial data: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatCurrency = (amount: number) => `$${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Financiero</h1>
        <p className="text-muted-foreground">
          Un resumen en tiempo real de la salud financiera de la plataforma.
        </p>
         <p className="mt-2 text-sm text-gray-500">
            Actualmente viendo como: <strong>{viewRole}</strong>
        </p>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visión General</TabsTrigger>
          <TabsTrigger value="doctor_settlements" disabled>Liquidaciones (Doctores)</TabsTrigger>
          <TabsTrigger value="vendor_commissions" disabled>Comisiones (Vendedores)</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="mt-6">
          {loading ? (
             <div className="flex items-center justify-center p-12 rounded-lg border bg-card">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-muted-foreground ml-4">Calculando métricas financieras...</p>
             </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard 
                    title="Ingresos Totales (Bruto)"
                    value={formatCurrency(metrics.totalRevenue)}
                    icon={<DollarSign className="h-5 w-5 text-muted-foreground" />}
                    description="Suma de todos los servicios completados"
                />
                <StatCard 
                    title="Cuentas por Pagar (Doctores)"
                    value={formatCurrency(metrics.accountsPayableDoctors)}
                    icon={<CreditCard className="h-5 w-5 text-muted-foreground" />}
                    description="Monto total a liquidar a los doctores"
                />
                <StatCard 
                    title="Ganancia Neta (CrediSalud)"
                    value={formatCurrency(metrics.netRevenueCrediSalud)}
                    icon={<TrendingUp className="h-5 w-5 text-muted-foreground" />}
                    description="Comisión total de la plataforma"
                />
                <StatCard 
                    title="Citas Completadas"
                    value={String(metrics.completedAppointments)}
                    icon={<Users className="h-5 w-5 text-muted-foreground" />}
                    description="Citas que han generado ingresos"
                />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
