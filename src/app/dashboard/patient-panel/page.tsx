'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, MessageSquare, Calendar, CreditCard, HeartPulse, Wallet } from "lucide-react";
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { SpecialtyList } from '@/features/specialties/components/specialty-list';

// --- Tarjeta de Acción Reutilizable ---
const ActionCard = ({ title, description, icon, href, external = false }: { title: string, description: string, icon: React.ReactNode, href: string, external?: boolean }) => (
    <Card className="hover:shadow-lg hover:border-primary/50 transition-all duration-300 group flex flex-col">
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 text-primary p-3 rounded-lg">
                    {icon}
                </div>
                <div>
                    <CardTitle className="text-lg">{title}</CardTitle>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-grow">
            <CardDescription>{description}</CardDescription>
        </CardContent>
        <div className="p-4 pt-0">
             <Button asChild variant="outline" className="w-full group-hover:bg-accent">
                {external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                        Acceder ahora <ArrowRight className="ml-2 h-4 w-4" />
                    </a>
                ) : (
                    <Link href={href}>
                        Acceder ahora <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                )}
            </Button>
        </div>
    </Card>
);

// --- Cintillo de CrediPulso ---
const CrediPulseBanner = () => {
    const { userProfile } = useAuth();
    const crediPulse = userProfile?.crediPulse ?? 0;

    let level = { name: "Nuevo Amigo", emoji: "⚪️" };
    if (crediPulse >= 1000) {
        level = { name: "Socio VIP", emoji: "🟣" };
    } else if (crediPulse >= 500) {
        level = { name: "Embajador Saludable", emoji: "🔵" };
    } else if (crediPulse >= 200) {
        level = { name: "Miembro Confiable", emoji: "🟢" };
    }

    return (
        <Card className="bg-gradient-to-r from-primary/90 to-primary text-primary-foreground">
            <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
                <div className="flex items-center gap-3">
                    <HeartPulse className="h-8 w-8" />
                    <div>
                        <p className="text-sm opacity-90">Tu Credi-Pulso</p>
                        <p className="text-2xl font-bold">{crediPulse} pts</p>
                    </div>
                </div>
                <div className="mt-2 sm:mt-0">
                    <p className="text-sm opacity-90">Nivel Actual</p>
                    <p className="text-lg font-semibold">{level.name} {level.emoji}</p>
                </div>
            </CardContent>
        </Card>
    );
};


export default function PatientPanelPage() {
    const { userProfile } = useAuth();
    const userName = userProfile?.nombre || 'Usuario';

    const actionCards = [
        {
            title: "Médico Virtual IA",
            description: "Obtén un pre-diagnóstico y orientación sobre la especialidad que necesitas consultar. Disponible próximamente.",
            icon: <Bot className="h-6 w-6" />,
            href: "#"
        },
        {
            title: "Asistencia 24/7",
            description: "¿Tienes dudas? Habla directamente con un asesor a través de WhatsApp para resolver tus inquietudes.",
            icon: <MessageSquare className="h-6 w-6" />,
            href: "https://wa.me/584125345610",
            external: true
        },
        {
            title: "Mis Citas",
            description: "Revisa tus próximas citas, consulta el historial y gestiona tus recordatorios en un solo lugar.",
            icon: <Calendar className="h-6 w-6" />,
            href: "/dashboard/my-appointments"
        },
        {
            title: "Mi Plan de Pago",
            description: "Consulta el estado de tu financiamiento, próximas cuotas y realiza pagos de forma segura y rápida.",
            icon: <CreditCard className="h-6 w-6" />,
            href: "/dashboard/my-plan"
        }
    ];

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start gap-6">
                <div className="flex-grow">
                    <h1 className="text-3xl font-bold">Bienvenido a tu nueva mejor version, {userName}</h1>
                    <p className="text-muted-foreground">Tu centro de control para una vida más saludable.</p>
                </div>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tu Wallet</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">$0.00</div>
                        <p className="text-xs text-muted-foreground">Comisiones por referidos</p>
                    </CardContent>
                </Card>
            </div>

            <CrediPulseBanner />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {actionCards.map(card => (
                    <ActionCard key={card.title} {...card} />
                ))}
            </div>

            <div className="pt-8">
                <h2 className="text-2xl font-bold text-center mb-2">Explora Nuestros Servicios</h2>
                <p className="text-muted-foreground text-center mb-8">Paso 1: Elige una especialidad para comenzar a agendar tu cita.</p>
                <SpecialtyList />
            </div>
        </div>
    );
}
