'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config'; // CORRECCIÓN CRÍTICA
import { useParams } from 'next/navigation';

// Interfaz para la propuesta, basada en la estructura que me mostraste
interface Proposal {
  id: string;
  appointmentId: string;
  patientName: string;
  doctorName?: string;
  specialty?: string;
  status: 'draft' | 'approved' | 'rejected'; // Asumo los posibles estados
  createdAt: Timestamp;
  // Campos opcionales que se llenarán en el formulario
  appointmentBudgetAmount?: number;
  doctorMinimumUpfrontPercent?: number;
  doctorSuggestedMonths?: number;
}

export default function ProposalEditPage() {
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const params = useParams();
  const { id } = params;

  useEffect(() => {
    if (typeof id !== 'string') {
      setError("ID de propuesta inválido.");
      setLoading(false);
      return;
    }

    const fetchProposal = async () => {
      try {
        const proposalRef = doc(db, 'proposals', id);
        const docSnap = await getDoc(proposalRef);

        if (docSnap.exists()) {
          setProposal({ id: docSnap.id, ...docSnap.data() } as Proposal);
        } else {
          setError("No se encontró la propuesta.");
        }
      } catch (err) {
        console.error("Error al cargar la propuesta:", err);
        setError("Hubo un error al cargar los datos.");
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [id]);

  if (loading) {
    return <div className="p-8">Cargando datos de la propuesta...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-500">Error: {error}</div>;
  }

  if (!proposal) {
    return <div className="p-8">No hay datos para mostrar.</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Editar Propuesta</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md space-y-4">
        <h2 className="text-xl font-semibold border-b pb-2">Información de la Cita</h2>
        <p><strong>Paciente:</strong> {proposal.patientName}</p>
        <p><strong>Doctor:</strong> {proposal.doctorName || 'N/A'}</p>
        <p><strong>Especialidad:</strong> {proposal.specialty || 'N/A'}</p>
        <p><strong>Estado Actual:</strong> <span className="font-mono bg-gray-200 px-2 py-1 rounded">{proposal.status}</span></p>
        
        <div className="pt-6">
          <h2 className="text-xl font-semibold border-b pb-2">Detalles del Presupuesto</h2>
          <p className="mt-4 text-gray-500">A continuación se mostrará el formulario para editar estos valores.</p>
          <p><strong>Monto del Presupuesto:</strong> {proposal.appointmentBudgetAmount || '(sin definir)'}</p>
          <p><strong>Porcentaje Inicial Mínimo:</strong> {proposal.doctorMinimumUpfrontPercent || ' (sin definir)'}</p>
          <p><strong>Meses de Financiación Sugeridos:</strong> {proposal.doctorSuggestedMonths || ' (sin definir)'}</p>
        </div>
      </div>
    </div>
  );
}
