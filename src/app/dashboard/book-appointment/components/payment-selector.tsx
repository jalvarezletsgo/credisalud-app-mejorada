'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Smartphone, Landmark, UserCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaymentSelectorProps {
  isActive: boolean;
  onPaymentChange: (details: { method: string | null; reference?: string }) => void; // MODIFICADO
}

export const PaymentSelector = ({ isActive, onPaymentChange }: PaymentSelectorProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [referenceNumber, setReferenceNumber] = useState('');

  const handleMethodSelect = (methodId: string) => {
    const newMethod = selectedMethod === methodId ? null : methodId;
    setSelectedMethod(newMethod);
  };

  // Efecto para comunicar cambios al componente padre
  useEffect(() => {
    if (selectedMethod === 'pago_movil') {
      onPaymentChange({ method: selectedMethod, reference: referenceNumber });
    } else {
      onPaymentChange({ method: selectedMethod });
    }
  }, [selectedMethod, referenceNumber, onPaymentChange]);

  const paymentMethods = [
    {
      id: 'pago_movil',
      label: 'Pago Móvil a CrediSalud',
      icon: <Smartphone className="w-5 h-5 mr-3" />
    },
    {
      id: 'efectivo',
      label: 'Efectivo en Consultorio',
      icon: <Landmark className="w-5 h-5 mr-3" />
    },
    {
      id: 'referido',
      label: 'Referido Directo del Dr.',
      icon: <UserCheck className="w-5 h-5 mr-3" />
    }
  ];

  return (
    <div className={cn("p-6 border rounded-lg shadow-sm bg-white", !isActive && 'opacity-50 pointer-events-none')}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">4. Confirma tu pago</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {paymentMethods.map(method => (
          <Button 
            key={method.id}
            variant={selectedMethod === method.id ? 'default' : 'outline'}
            className="w-full h-auto py-3 flex items-center justify-start text-left text-sm"
            onClick={() => handleMethodSelect(method.id)}
          >
            {method.icon}
            <span className="flex-grow">{method.label}</span>
          </Button>
        ))}
      </div>

      {selectedMethod === 'pago_movil' && (
        <div className="p-4 border bg-gray-50 rounded-lg space-y-3 mt-4">
            <p className="text-sm font-semibold">Datos para Pago Móvil</p>
            <p className="text-xs text-gray-600">Teléfono: 0412-5509276 | CI: V-15763269 | Banco: Banesco</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pago-movil-ref" className="text-xs font-medium">Número de Referencia</label>
                  <Input 
                    id="pago-movil-ref" 
                    placeholder="Ej: 00123456" 
                    className="mt-1" 
                    value={referenceNumber} // Controlado por el estado
                    onChange={(e) => setReferenceNumber(e.target.value)} // Actualiza el estado
                  />
                </div>
                <div>
                  <label htmlFor="pago-movil-comp" className="text-xs font-medium">Comprobante (Opcional)</label>
                  <Input id="pago-movil-comp" type="file" className="mt-1" />
                </div>
            </div>
        </div>
      )}

      <div className="mt-4">
          <label htmlFor="referral-code" className="text-sm font-medium text-gray-600">Código de Referido (Opcional)</label>
          <Input id="referral-code" placeholder="Ej: G69KE3" className="mt-1" />
      </div>

    </div>
  );
};
