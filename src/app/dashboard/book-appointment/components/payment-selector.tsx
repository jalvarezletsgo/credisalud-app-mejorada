'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Smartphone, Landmark, UserCheck } from 'lucide-react';

interface PaymentSelectorProps {
  isActive: boolean;
  onMethodChange: (methodId: string | null) => void;
}

export const PaymentSelector = ({ isActive, onMethodChange }: PaymentSelectorProps) => {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  const handleMethodSelect = (methodId: string) => {
    const newMethod = selectedMethod === methodId ? null : methodId;
    setSelectedMethod(newMethod);
    onMethodChange(newMethod);
  };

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
    <div className={`p-6 border rounded-lg shadow-sm bg-white ${!isActive && 'opacity-50'}`}>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">4. Confirma tu pago</h3>
      <div className={`${!isActive && 'pointer-events-none'}`}>
        {/* Metodos de pago */}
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

        {/* Seccion dinamica para Pago Movil */}
        {selectedMethod === 'pago_movil' && (
          <div className="p-4 border bg-gray-50 rounded-lg space-y-3 mt-4">
              <p className="text-sm font-semibold">Datos para Pago Móvil</p>
              <p className="text-xs text-gray-600">Teléfono: 0412-5509276 | CI: V-15763269 | Banco: Banesco</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pago-movil-ref" className="text-xs font-medium">Número de Referencia</label>
                    <Input id="pago-movil-ref" placeholder="Ej: 00123456" className="mt-1" />
                  </div>
                  <div>
                    <label htmlFor="pago-movil-comp" className="text-xs font-medium">Comprobante (Opcional)</label>
                    <Input id="pago-movil-comp" type="file" className="mt-1" />
                  </div>
              </div>
          </div>
        )}

        {/* Codigo de referido general (distinto al de "Referido por Dr") */}
        <div className="mt-4">
            <label htmlFor="referral-code" className="text-sm font-medium text-gray-600">Código de Referido (Opcional)</label>
            <Input id="referral-code" placeholder="Ej: G69KE3" className="mt-1" />
        </div>
      </div>
    </div>
  );
};
