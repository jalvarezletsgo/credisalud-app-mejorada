'use client';

import { CheckCircle, FileText, Calendar, Wallet, Award, Loader, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';


// --- NUEVA ESTRUCTURA DE PASOS ---
const steps = [
  { name: 'Cita Médica', icon: Calendar },
  { name: 'Presupuesto', icon: Wallet },
  { name: 'Formalización', icon: FileText },
  { name: 'Plan Activo', icon: Award },
];

const JourneyStepper = ({ currentStep = 1 }: { currentStep?: number }) => {
  return (
    <div className="p-6 md:p-8 bg-white rounded-lg shadow-md border">
      <h2 className="text-xl md:text-2xl font-bold text-center mb-8 text-gray-800">El Camino a tu Mejor Versión</h2>
      <div className="flex justify-between items-start relative max-w-2xl mx-auto">
        {/* Progress Line */}
        <div className="absolute top-5 left-0 w-full h-1 bg-gray-200" aria-hidden="true">
            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
        </div>

        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          let iconColorClass = 'bg-gray-300 text-gray-500';
          let textColorClass = 'text-gray-500';
          let Icon = step.icon;

          if (isCompleted) {
            iconColorClass = 'bg-primary text-primary-foreground';
            textColorClass = 'text-primary font-semibold';
            Icon = CheckCircle;
          } else if (isCurrent) {
            iconColorClass = 'bg-primary ring-4 ring-primary/20 text-primary-foreground';
            textColorClass = 'text-primary font-bold';
            Icon = Loader; // Usaremos el icono de carga para el paso actual
          }

          return (
            <div key={step.name} className="z-10 flex flex-col items-center w-20 sm:w-24">
              <div className={cn(
                "relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-500",
                 iconColorClass
              )}>
                <Icon className={cn("w-5 h-5", isCurrent && 'animate-spin')} />
              </div>
              <p className={cn("mt-2 text-center text-xs font-medium transition-colors duration-500", textColorClass)}>{step.name}</p>
            </div>
          );
        })}
      </div>
       <div className="mt-8 text-center">
        <p className="text-gray-600 text-sm md:text-base">Estás en el paso <span className="font-bold">{currentStep}</span> de {steps.length}: <span className="font-bold text-primary">{steps[currentStep - 1].name}</span>.</p>
        <p className="mt-1 text-xs md:text-sm text-gray-500">Te guiaremos en cada etapa del proceso.</p>
      </div>
    </div>
  );
};

export default JourneyStepper;
