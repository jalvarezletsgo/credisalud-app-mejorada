'use client';

import { CheckCircle, FileText, Calendar, Stethoscope, Bed, Loader } from 'lucide-react';

const steps = [
  { name: 'Plan Contratado', icon: CheckCircle },
  { name: 'Documentación', icon: FileText },
  { name: 'Citas Médicas', icon: Calendar },
  { name: 'Preparación', icon: Stethoscope },
  { name: 'Procedimiento', icon: Bed },
];

const CustomerProgressPanel = ({ currentStep = 2 }: { currentStep?: number }) => {
  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Progreso de tu Plan</h2>
      <div className="flex justify-between items-start relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 w-full h-1 bg-gray-200">
            <div className="h-full bg-blue-500" style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}></div>
        </div>

        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;

          let statusColorClass = 'text-gray-400';
          let iconBgColorClass = 'bg-gray-400';
          let Icon = step.icon;

          if (isCompleted) {
            statusColorClass = 'text-blue-600';
            iconBgColorClass = 'bg-blue-600';
            Icon = CheckCircle;
          } else if (isCurrent) {
            statusColorClass = 'text-blue-600 font-bold';
            iconBgColorClass = 'bg-blue-600';
            Icon = Loader; 
          }

          return (
            <div key={step.name} className="z-10 flex flex-col items-center w-24">
              <div className={`relative flex items-center justify-center w-12 h-12 rounded-full ${iconBgColorClass}`}>
                <Icon className={`w-6 h-6 text-white ${isCurrent ? 'animate-spin' : ''}`} />
              </div>
              <p className={`mt-3 text-center text-sm ${statusColorClass}`}>{step.name}</p>
            </div>
          );
        })}
      </div>
       <div className="mt-10 text-center">
        <p className="text-gray-600">Estás en el paso <span className="font-bold">{currentStep}</span> de {steps.length}: <span className="font-bold">{steps[currentStep - 1].name}</span>.</p>
        <p className="mt-2 text-sm text-gray-500">Te guiaremos en cada etapa del proceso.</p>
      </div>
    </div>
  );
};

export default CustomerProgressPanel;
