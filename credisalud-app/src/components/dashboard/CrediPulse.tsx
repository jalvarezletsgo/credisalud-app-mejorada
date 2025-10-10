'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useFirebase } from "@/app/providers";

// --- Iconos --- 
const ShieldCheckIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const HeartPulseIcon = (props: React.SVGProps<SVGSVGElement>) => (
     <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.5 12.5c0-6.5-15-6.5-15 0 0 4.5 6 10 7.5 10s7.5-5.5 7.5-10z"></path>
        <path d="M2 12h4l2 5 3-10 2 5h4"></path>
    </svg>
);


// Definición de Niveles de Credi-Pulso
const levels = [
    { name: "Nuevo Amigo", min: 0, next: 200, color: "text-gray-400", bgColor: "bg-gray-100", pulseColor: "⚪️", benefit: "Acceso a Financiamiento Básico" },
    { name: "Miembro Confiable", min: 200, next: 500, color: "text-green-400", bgColor: "bg-green-600", pulseColor: "🟢", benefit: "Descuento en comisiones" },
    { name: "Embajador Saludable", min: 500, next: 1000, color: "text-blue-400", bgColor: "bg-blue-600", pulseColor: "🔵", benefit: "Mejores tasas de financiamiento" },
    { name: "Socio VIP", min: 1000, next: Infinity, color: "text-purple-400", bgColor: "bg-purple-600", pulseColor: "🟣", benefit: "Comisiones mínimas y atención concierge" },
];


export const CrediPulse = () => {
  const { user } = useFirebase();

  const currentScore = user?.crediPulse ?? 0;

  // Encontrar el nivel actual basado en el puntaje
  const currentLevelInfo = levels.slice().reverse().find(l => currentScore >= l.min) || levels[0];
  
  // Encontrar el siguiente nivel
  const nextLevelIndex = levels.findIndex(l => l.name === currentLevelInfo.name) + 1;
  const nextLevelInfo = nextLevelIndex < levels.length ? levels[nextLevelIndex] : null;

  // Calcular el progreso
  const progressPercentage = nextLevelInfo 
    ? ((currentScore - currentLevelInfo.min) / (nextLevelInfo.min - currentLevelInfo.min)) * 100
    : 100;


  return (
    <Card className={`w-full ${currentLevelInfo.bgColor} text-white shadow-lg`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Tu Credi-Pulso</CardTitle>
          <HeartPulseIcon className="w-6 h-6" />
        </div>
      </CardHeader>
      <CardContent className="text-center">
        <div className="text-5xl font-bold">{currentScore}</div>
        <p className="font-semibold mt-1 flex items-center justify-center">
            <span className="mr-2 text-xl">{currentLevelInfo.pulseColor}</span>
            {currentLevelInfo.name}
        </p>
        
        {nextLevelInfo ? (
            <div className="mt-4 text-left text-xs">
                <p className="opacity-80">Progreso al siguiente nivel</p>
                <Progress value={progressPercentage} className="w-full mt-1" />
                <div className="flex justify-between opacity-80 mt-1">
                    <span>{currentScore} pts</span>
                    <span>{nextLevelInfo.name} ({nextLevelInfo.min} pts)</span>
                </div>
            </div>
        ) : (
            <div className="mt-4 text-center text-xs opacity-90">
                ¡Has alcanzado el nivel máximo!
            </div>
        )}

        <div className="mt-4 pt-3 border-t border-white/20 text-left">
            <p className="text-sm"><span className="font-bold">Beneficio Actual:</span> {currentLevelInfo.benefit}</p>
        </div>
      </CardContent>
    </Card>
  );
}
