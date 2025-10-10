'use client'

import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { useFirebase } from '@/app/providers';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    // Ahora también obtenemos la función signOut
    const { user, loading, signOut } = useFirebase();
    const router = useRouter();

    useEffect(() => {
        if (!loading && (!user || user.role !== 'admin')) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <p className="text-lg font-semibold">Verificando acceso...</p>
            </div>
        );
    }

    return (
        <div className="flex bg-gray-50 min-h-screen">
            {/* Pasamos la función signOut al menú lateral */}
            <AdminSidebar signOut={signOut} />
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
