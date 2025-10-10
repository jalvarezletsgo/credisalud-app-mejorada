
'use client'

import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { useFirebase } from '@/app/providers';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Toaster } from "sonner";


export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, loading, signOut } = useFirebase();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                // Si no hay usuario, redirigir al login
                router.replace('/login');
            } else if (user.role !== 'admin' && pathname.startsWith('/dashboard/admin')) {
                // Si el usuario no es admin pero intenta acceder a una ruta de admin,
                // lo redirigimos a su propio dashboard o a la página principal.
                router.replace('/dashboard/client'); 
            }
        }
    }, [user, loading, router, pathname]);

    if (loading || !user || user.role !== 'admin') {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-100">
                <div className="text-center">
                    <p className="text-lg font-semibold">CrediSalud</p>
                    <p className="text-gray-500">Verificando credenciales de administrador...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <AdminSidebar signOut={signOut} />
            <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
                <Toaster richColors />
                {children}
            </main>
        </div>
    );
}
