'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, MessageSquare, Calendar, CreditCard, HeartPulse, Wallet, Gift, Zap } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { SpecialtyList } from '@/features/specialties/components/specialty-list';

// --- Tarjeta de Estadística Reutilizable (para la parte superior) ---
const StatCard = ({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) => (
    <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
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

    const actionButtons = [
        {
            title: "Médico Virtual IA",
            description: "Obtén un pre-diagnóstico.",
            icon: <Bot className="h-5 w-5" />,
            href: "/dashboard/medico-ia"
        },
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
        },
        {
            title: "Vital-Express",
            description: "Crédito para emergencias.",
            icon: <Zap className="h-5 w-5" />,
            href: "/dashboard/vital-express"
        }
    ];

    return (
        <div className="space-y-8">
             <div className="grid gap-6 md:grid-cols-3">
                 <StatCard title="Mi Credi-Pulso" value={`${crediPulse} pts`} icon={<HeartPulse className="h-4 w-4 text-muted-foreground" />} />
                <StatCard title="Tu Wallet" value="$0.00" icon={<Wallet className="h-4 w-4 text-muted-foreground" />} />
                 <Card className="flex flex-col justify-center">
                    <CardContent className="pt-6">
                         <Button asChild className="w-full" variant="outline">
                             <a href="https://wa.me/584125345610" target="_blank" rel="noopener noreferrer">
                                <MessageSquare className="mr-2 h-4 w-4"/> Asistencia 24/7
                            </a>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* --- NUEVO LAYOUT GRID --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                
                {/* Columna Central - Especialidades */}
                <div className="lg:col-span-2">
                     <h2 className="text-2xl font-bold text-center mb-2">Explora Nuestros Servicios</h2>
                     <p className="text-muted-foreground text-center mb-8">Elige una especialidad para comenzar a agendar tu cita.</p>
                     <SpecialtyList />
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