'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, MessageSquare, Calendar, CreditCard, HeartPulse, Wallet, Gift, Zap } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { SpecialtyList } from '@/features/specialties/components/specialty-list';
import { getVitalExpressCreditLine } from '@/features/finance/services/financialService';
import Image from 'next/image';

// --- Tarjeta de Estadística Reutilizable (para la parte superior) ---
const StatCard = ({ title, value, icon, action }: { title: string, value: string, icon: React.ReactNode, action?: React.ReactNode }) => (
    <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            {action ? action : <div className="text-2xl font-bold">{value}</div>}
        </CardContent>
    </Card>
);

// --- Botón de Acción para la Barra Lateral ---
const ActionButton = ({ title, description, icon, href, external = false }: { title: string, description: string, icon: React.ReactNode, href: string, external?: boolean }) => (
    <Button asChild variant="ghost" className="h-auto w-full justify-start text-left p-4">
        {external ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4">
                <div className="bg-secondary p-3 rounded-lg text-secondary-foreground">{icon}</div>
                <div className="flex-grow">
                    <p className="font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
            </a>
        ) : (
            <Link href={href} className="flex items-center gap-4">
                <div className="bg-secondary p-3 rounded-lg text-secondary-foreground">{icon}</div>
                <div className="flex-grow">
                    <p className="font-semibold">{title}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
            </Link>
        )}
    </Button>
);


const capitalize = (s: string | undefined) => {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export default function PatientPanelPage() {
    const { userProfile } = useAuth();
    const crediPulse = userProfile?.crediPulse ?? 0;
    const vitalExpressLimit = getVitalExpressCreditLine(crediPulse);

    const actionButtons = [
        {
            title: "Mis Citas",
            description: "Consulta tu historial.",
            icon: <Calendar className="h-5 w-5" />,
            href: "/dashboard/my-appointments"
        },
        {
            title: "Mi Plan de Pago",
            description: "Gestiona tu financiamiento.",
            icon: <CreditCard className="h-5 w-5" />,
            href: "/dashboard/my-plan"
        },
        {
            title: "Refiere y Gana",
            description: "Obtén recompensas.",
            icon: <Gift className="h-5 w-5" />,
            href: "/dashboard/refer"
        }
    ];

    return (
        <div className="space-y-8">
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Mi Credi-Pulso" value={`${crediPulse} pts`} icon={<HeartPulse className="h-4 w-4 text-muted-foreground" />} />
                <StatCard title="Vital-Express" value={`$${vitalExpressLimit.toFixed(2)}`} icon={<Zap className="h-4 w-4 text-muted-foreground" />} />
                <StatCard title="Tu Wallet" value="$0.00" icon={<Wallet className="h-4 w-4 text-muted-foreground" />} />
                <StatCard 
                    title="Asistencia 24/7"
                    value=""
                    icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />}
                    action={
                         <Button asChild className="w-full" variant="outline">
                             <a href="https://wa.me/584125345610" target="_blank" rel="noopener noreferrer">
                                Contactar ahora
                            </a>
                        </Button>
                    }
                />
            </div>

            {/* --- NUEVO LAYOUT GRID --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                
                {/* Columna Central - Especialidades */}
                <div className="lg:col-span-2 space-y-8">
                     <div>
                        <h2 className="text-2xl font-bold text-center mb-2">Asistente Médico Virtual</h2>
                        <p className="text-muted-foreground text-center mb-6">Obtén un pre-diagnóstico y orientación sobre la especialidad que necesitas.</p>
                         <Link href="/dashboard/medico-ia" className="block">
                            <Card className="hover:shadow-lg transition-shadow duration-300 cursor-pointer overflow-hidden group">
                              <div className="relative h-40 w-full">
                                <Image
                                  src="/img/medico-virtual.jpg"
                                  alt="Médico Virtual IA"
                                  fill
                                  sizes="(max-width: 768px) 100vw, 66vw"
                                  style={{ objectFit: 'cover' }}
                                  className="transition-transform duration-300 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-10 transition-all duration-300"></div>
                              </div>
                              <CardHeader className="p-4 bg-background">
                                <CardTitle className="text-center text-base font-semibold">Consultar con IA</CardTitle>
                              </CardHeader>
                            </Card>
                        </Link>
                    </div>

                     <div>
                        <h2 className="text-2xl font-bold text-center mb-2">Explora Nuestros Servicios</h2>
                        <p className="text-muted-foreground text-center mb-8">Elige una especialidad para comenzar a agendar tu cita.</p>
                        <SpecialtyList />
                    </div>
                </div>
                
                {/* Columna Derecha - Botones de Acción */}
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>Acceso Rápido</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2">
                           {actionButtons.map(btn => (
                                <ActionButton key={btn.title} {...btn} />
                           ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}