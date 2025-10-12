'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode, useState, createContext, useContext } from 'react';
import Link from 'next/link';
import {
  HeartPulse, LogOut, LayoutDashboard, Calendar, User, ShieldCheck, Briefcase, Stethoscope, Users, FileCheck2, TrendingUp, Store, UserSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// --- Contexto y Hooks ---
type Role = 'patient' | 'admin' | 'vendor' | 'doctor' | 'superadmin';
const roleRootPaths: Record<Role, string> = {
    admin: '/dashboard/financial-dashboard',
    superadmin: '/dashboard/financial-dashboard',
    patient: '/dashboard/patient-panel',
    vendor: '/dashboard/vendor-panel',
    doctor: '/dashboard/doctor-panel',
};
interface DashboardContextType { viewRole: Role; setViewRole: (role: Role) => void; }
const DashboardContext = createContext<DashboardContextType | undefined>(undefined);
export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) throw new Error('useDashboard must be used within a DashboardProvider');
  return context;
};

// --- Componente de Link de la Barra Lateral ---
const SidebarLink = ({ href, icon, label, currentPath, notificationCount }: { href: string; icon: ReactNode; label: string; currentPath: string, notificationCount?: number }) => {
  const isActive = currentPath === href || (href !== '/dashboard' && currentPath.startsWith(href));
  return (
    <Link href={href} className={cn(
        "flex items-center justify-between px-4 py-2 text-sm font-medium rounded-lg transition-colors",
        isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
      )}>
        <div className="flex items-center">
          {icon}
          {label}
        </div>
        {notificationCount && notificationCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {notificationCount}
            </span>
        )}
    </Link>
  );
};

// --- Navegación Principal del Admin (RUTA CALENDARIO CORREGIDA) ---
const adminNavLinks = [
  { href: '/dashboard/financial-dashboard', icon: <TrendingUp className="mr-3 h-5 w-5" />, label: 'Dashboard Financiero' },
  { href: '/dashboard/operations-center', icon: <Briefcase className="mr-3 h-5 w-5" />, label: 'Centro de Operaciones' },
  { href: '/dashboard/formalization-review', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Revisión de Formalización', notificationCount: 2 },
  { href: '/dashboard/admin/calendar', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Calendario Global' }, // <-- RUTA CORREGIDA
  { href: '/dashboard/admin/user-management', icon: <Users className="mr-3 h-5 w-5" />, label: 'Gestión de Usuarios' },
  { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil de Admin' },
];

// --- Links para otras vistas de Rol ---
const roleSpecificLinks: Record<Role, { href: string; icon: ReactNode; label: string }[]> = {
  superadmin: adminNavLinks,
  admin: adminNavLinks,
  patient: [
    { href: '/dashboard/patient-panel', icon: <LayoutDashboard className="mr-3 h-5 w-5" />, label: 'Panel Principal' },
    { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
    { href: '/dashboard/my-appointments', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Mis Citas' },
    { href: '/dashboard/my-plan', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Mi Plan de Pago' },
  ],
  vendor: [{ href: '/dashboard/vendor-panel', icon: <Store className="mr-3 h-5 w-5" />, label: 'Panel de Vendedor' }],
  doctor: [{ href: '/dashboard/doctor-panel', icon: <Stethoscope className="mr-3 h-5 w-5" />, label: 'Panel de Doctor' }],
};


// --- Selector de Vistas de Rol ---
const RoleViewSwitcher = ({ currentView, setView }: { currentView: Role, setView: (role: Role) => void }) => {
  const roles: { id: Role; label: string; icon: ReactNode }[] = [
    { id: 'admin', label: 'Panel de Admin', icon: <ShieldCheck className="mr-3 h-5 w-5" /> },
    { id: 'patient', label: 'Panel de Cliente', icon: <UserSquare className="mr-3 h-5 w-5" /> },
    { id: 'vendor', label: 'Panel de Vendedor', icon: <Store className="mr-3 h-5 w-5" /> },
    { id: 'doctor', label: 'Panel de Doctor', icon: <Stethoscope className="mr-3 h-5 w-5" /> },
  ];

  return (
    <div className="mt-6 pt-4 border-t">
        <h3 className="px-4 mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Vistas de Rol</h3>
        <nav className="space-y-1">
            {roles.map((role) => (
                <button key={role.id} onClick={() => setView(role.id)} className={cn(
                    "w-full flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors text-left",
                    currentView === role.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
                )}>
                    {role.icon} {role.label}
                </button>
            ))}
        </nav>
    </div>
  );
}

// --- Layout Principal ---
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, userProfile, loading, logOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [viewRole, setViewRole] = useState<Role>('admin');

  useEffect(() => {
     if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const canSwitchRoles = userProfile?.role === 'superadmin' || userProfile?.role === 'admin';

  useEffect(() => {
    if (userProfile && !canSwitchRoles) {
      setViewRole(userProfile.role as Role);
    } else if (userProfile && canSwitchRoles) {
      // Cuando el perfil de admin carga, nos aseguramos que la vista inicial sea admin
      setViewRole('admin');
    }
  }, [userProfile, canSwitchRoles]);

  // --- INICIO DE LA CORRECCIÓN ---
  const handleSetViewRole = (newRole: Role) => {
      setViewRole(newRole);
      const targetPath = roleRootPaths[newRole];
      router.push(targetPath);
  };
  // --- FIN DE LA CORRECCIÓN ---

  if (loading || !user || !userProfile) {
    return <div className="flex items-center justify-center min-h-screen">Cargando...</div>;
  }

  const userName = userProfile.nombre || user.email?.split('@')[0] || 'Usuario';
  const userRoleDisplay = userProfile.role === 'superadmin' ? 'Super Admin' : userProfile.role;

  const navLinks = canSwitchRoles ? roleSpecificLinks[viewRole] : roleSpecificLinks[userProfile.role as Role] || [];

  return (
    <DashboardContext.Provider value={{ viewRole, setViewRole: handleSetViewRole }}>
      <div className="flex min-h-screen bg-secondary">
        <aside className="w-72 bg-background border-r flex flex-col">
          <div className="h-16 flex items-center px-6 border-b">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
              <HeartPulse className="h-7 w-7" />
              <span className="text-xl">CrediSalud</span>
            </Link>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="px-4 mb-4">
              <p className="font-semibold text-foreground truncate">{userName}</p>
              <p className="text-sm text-muted-foreground capitalize">{userRoleDisplay}</p>
            </div>
            <nav className="space-y-1">
              {navLinks.map((link) => (
                 <SidebarLink key={link.href} {...link} currentPath={pathname} />
              ))}
            </nav>
            {canSwitchRoles && <RoleViewSwitcher currentView={viewRole} setView={handleSetViewRole} />}
          </div>
          <div className="p-4 border-t">
             <Button onClick={logOut} variant="ghost" className="w-full justify-start text-muted-foreground">
              <LogOut className="mr-3 h-5 w-5" />
              Cerrar Sesión
            </Button>
          </div>
        </aside>

        <main className="flex-1 flex flex-col">
          <header className="h-16 bg-background border-b flex items-center px-6 justify-end" />
          <div className="flex-1 p-6 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
