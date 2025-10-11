'use client';

import { useAuth } from '@/lib/firebase/authContext';
import Link from 'next/link';

export default function AdminDashboard() {
    const { user, userProfile } = useAuth();

    return (
        <div className="container mx-auto p-4 md:p-10">
            <h1 className="text-3xl font-bold mb-4">Panel de Administrador</h1>
            <p className="mb-2">Bienvenido, {userProfile?.name || 'Admin'}.</p>
            <p className="mb-8">Has accedido al área de administración de CrediSalud.</p>
            <Link href="/dashboard/profile" className="text-blue-500 hover:underline">
                Ver mi perfil
            </Link>
        </div>
    );
}
