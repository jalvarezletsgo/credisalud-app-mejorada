'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils'; 

import { 
    LayoutDashboardIcon, 
    UsersIcon, 
    FileCheckIcon,
    UserCogIcon,
    ClipboardListIcon,
    LogOutIcon,
    ShieldCheckIcon,
    HandshakeIcon,
    HeartPulseIcon,
    CalendarIcon 
} from './SidebarIcons';

// Estructura de navegación unificada bajo /dashboard/admin
const mainNavLinks = [
  { href: '/dashboard/admin', label: 'Panel Principal', icon: LayoutDashboardIcon },
  { href: '/dashboard/admin/appointments', label: 'Calendario Global', icon: CalendarIcon },
  { href: '/dashboard/admin/users', label: 'Gestión de Usuarios', icon: UsersIcon },
  { href: '/dashboard/admin/formalization', label: 'Formalización', icon: FileCheckIcon, disabled: true },
  { href: '/dashboard/admin/profile', label: 'Mi Perfil', icon: UserCogIcon, disabled: true },
];

// Vistas para simular otros roles
const roleViewLinks = [
    { href: '/dashboard/client', label: 'Vista de Cliente', icon: HeartPulseIcon },
    { href: '/dashboard/seller', label: 'Vista de Vendedor', icon: HandshakeIcon, disabled: true }, 
    { href: '/dashboard/doctor', label: 'Vista de Doctor', icon: ClipboardListIcon, disabled: true }, 
];

const NavLink = ({ href, label, icon: Icon, currentPath, disabled }: any) => {
    // La ruta está activa si el path actual comienza con el href del link.
    // Para el dashboard principal, se requiere una coincidencia exacta.
    const isActive = !disabled && (href === '/dashboard/admin' ? currentPath === href : currentPath.startsWith(href));
    
    const linkContent = (
        <a className={cn(
            'flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
            isActive 
                ? 'bg-blue-100 text-blue-700' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
            disabled && 'text-gray-400 cursor-not-allowed hover:bg-transparent'
        )}>
            <Icon className="mr-3 h-5 w-5" />
            {label}
        </a>
    );

    if (disabled) {
        return <div className="cursor-not-allowed">{linkContent}</div>;
    }

    return (
        <Link href={href} legacyBehavior>
            {linkContent}
        </Link>
    );
};

export const AdminSidebar = ({ signOut }: { signOut?: () => void }) => {
    const pathname = usePathname();

    const handleSignOut = (e: React.MouseEvent) => {
        e.preventDefault();
        if (signOut) {
            signOut();
        }
    };

    return (
        <aside className="w-64 flex-shrink-0 flex-col h-screen bg-white border-r overflow-y-auto sticky top-0 hidden md:flex">
            <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">Panel de Control</h2>
                <p className="text-sm text-gray-500">Administrador</p>
            </div>

            <nav className="flex-grow p-4 space-y-6">
                <div>
                    <h3 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Principal</h3>
                    {mainNavLinks.map(link => 
                        <NavLink key={link.href} {...link} currentPath={pathname} />
                    )}
                </div>

                <div>
                    <h3 className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Simular Vistas de Rol</h3>
                    <div className="space-y-1">
                        {roleViewLinks.map(link => 
                            <NavLink key={link.href} {...link} currentPath={pathname} />
                        )}
                    </div>
                </div>
            </nav>
            
            <div className="p-4 border-t">
                 <a href="#" onClick={handleSignOut} className={cn(
                    'flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                    'text-gray-600 hover:bg-red-100 hover:text-red-700'
                 )}>
                    <LogOutIcon className="mr-3 h-5 w-5" />
                    Cerrar Sesión
                </a>
            </div>
        </aside>
    );
}
