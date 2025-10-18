
import { DoctorSchedule } from "@/features/schedules/components/doctor-schedule";

interface DoctorPageProps {
    params: {
        specialty: string;
        doctorId: string;
    };
}

/**
 * Página final del flujo de agendamiento, que muestra la agenda de un doctor específico.
 */
export default function DoctorPage({ params }: DoctorPageProps) {
    return (
        <div className="container mx-auto py-8">
            {/* 
              El componente DoctorSchedule se encarga de toda la lógica:
              - Obtener los datos del doctor y su agenda.
              - Mostrar estados de carga, error o "no encontrado".
              - Presentar la interfaz para la selección de horarios.
            */}
            <DoctorSchedule doctorId={params.doctorId} />
        </div>
    );
}
