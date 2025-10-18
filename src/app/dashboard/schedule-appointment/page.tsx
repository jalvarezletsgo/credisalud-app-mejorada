
'use client';
// Este archivo está obsoleto. La lógica se ha movido a /dashboard/book-appointment/page.tsx
// Lo mantendremos por ahora para evitar errores 404, pero será eliminado.
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

export default function DeprecatedScheduleAppointmentPage() {
    useEffect(() => {
        redirect('/dashboard/book-appointment');
    }, []);
    return null;
}
