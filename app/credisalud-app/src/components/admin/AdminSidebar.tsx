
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
    CalendarIcon // Mantengo el icono de calendario que es más intuitivo
} from './SidebarIcons';

// Estructura de navegación principal reorganizada y renombrada
const mainNavLinks = [
  // El Dashboard es para métricas futuras
  { href: '/admin', label: 'Dashboard (Próximamente)', icon: LayoutDashboardIcon, disabled: true },
  // "Gestión de Citas" se renombra a "Calendario Global" y se vuelve el punto central
  { href: '/dashboard/admin/appointments', label: 'Calendario Global', icon: CalendarIcon },
  { href: '/admin/users', label: 'Gestión de Usuarios', icon: UsersIcon },
  { href: '/admin/formalization', label: 'Revisión de Formalización', icon: FileCheckIcon },
  { href: '/admin/profile', label: 'Mi Perfil de Admin', icon: UserCogIcon },
];

// Las vistas de rol se mantienen igual
const roleViewLinks = [
    { href: '/admin', label: 'Panel de Admin', icon: ShieldCheckIcon },
    { href: '/dashboard/client', label: 'Panel de Cliente', icon: HeartPulseIcon },
    { href: '/dashboard/seller', label: 'Panel de Vendedor', icon: HandshakeIcon, disabled: true }, 
    { href: '/dashboard/doctor', label: 'Panel de Doctor', icon: ClipboardListIcon, disabled: true }, 
];

// El componente NavLink no necesita cambios
const NavLink = ({ href, label, icon: Icon, currentPath, disabled }: any) => {
    const isActive = !disabled && currentPath === href;
    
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
        <aside className="w-64 flex flex-col h-screen bg-white border-r overflow-y-auto sticky top-0">
            <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">Juan Alvarez</h2>
                <p className="text-sm text-gray-500">Admin</p>
            </div>

            <nav className="flex-grow p-4 space-y-4">
                <div>
                    {mainNavLinks.map(link => 
                        <NavLink key={link.href} {...link} currentPath={pathname} />
                    )}
                </div>

                <div>
                    <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vistas de Rol</h3>
                    <div className="mt-2 space-y-1">
                        {roleViewLinks.map(link => 
                            <NavLink key={link.href} {...link} currentPath={pathname} />
                        )}
                    </div>
                </div>
            </nav>
            
            <div className="p-4 border-t">
                 <a href="#" onClick={handleSignOut} className={cn(
                    'flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                    'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                 )}>
                    <LogOutIcon className="mr-3 h-5 w-5" />
                    Cerrar Sesión
                </a>
            </div>
        </aside>
    );
}
