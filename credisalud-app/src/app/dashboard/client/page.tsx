'use client';

import { useAuth } from '@/lib/firebase/authContext';
import Link from 'next/link';

export default function ClientDashboard() {
    const { user, userProfile } = useAuth();

    return (
        <div className="container mx-auto p-4 md:p-10">
            <h1 className="text-3xl font-bold mb-4">Bienvenido, {userProfile?.name || 'Usuario'}!</h1>
            <p className="mb-8">Este es tu panel de paciente. Desde aquí podrás gestionar tu salud.</p>
            <Link href="/dashboard/profile" className="text-blue-500 hover:underline">
                Ver mi perfil
            </Link>
        </div>
    );
}
