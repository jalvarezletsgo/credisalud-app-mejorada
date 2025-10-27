'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode, useState } from 'react';
import Link from 'next/link';
import {
  HeartPulse, LogOut, LayoutDashboard, Calendar, User, ShieldCheck, Briefcase, Stethoscope, Users, FileCheck2, TrendingUp, Store, UserSquare, CalendarPlus, LogIn, AlertTriangle, Gift, Loader2, Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { DashboardContext, useDashboard, Role, roleRootPaths } from '@/context/DashboardContext';
import type { UserProfile } from '@/types';
import { Toaster } from 'react-hot-toast';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';


// --- Pantalla de Carga Global ---
const FullScreenLoader = () => (
    <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center">
            <HeartPulse className="h-12 w-12 animate-pulse text-primary mb-4" />
            <p className="text-lg text-muted-foreground">Cargando tu sesión...</p>
        </div>
    </div>
);

// --- Barra de Suplantación ---
const ImpersonationBar = ({ adminName, stopImpersonating }: { adminName: string, stopImpersonating: () => void }) => (
    <div className="bg-yellow-400 text-yellow-900 font-bold px-4 sm:px-6 py-2 flex items-center justify-between shadow-md text-sm">
        <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 sm:mr-3" />
            <span className="hidden sm:inline">Estás actuando como un cliente.</span>
             <span className="sm:hidden">Modo Cliente</span>
        </div>
        <Button onClick={stopImpersonating} variant="ghost" size="sm" className="hover:bg-yellow-500 text-xs sm:text-sm">
            <LogIn className="mr-2 h-4 w-4" />
             <span className="hidden sm:inline">Volver a mi vista de Admin ({adminName})</span>
             <span className="sm:hidden">Volver a Admin</span>
        </Button>
    </div>
);


// --- Componente de Link de la Barra Lateral ---
const SidebarLink = ({ href, icon, label, currentPath, notificationCount, onClick }: { href: string; icon: ReactNode; label: string; currentPath: string, notificationCount?: number, onClick?: () => void }) => {
  const isActive = currentPath === href || (href !== '/dashboard' && currentPath.startsWith(href));
  return (
    <Link href={href} onClick={onClick} className={cn(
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

// --- Navegación Principal del Admin (CON GESTIÓN DE USUARIOS) ---
const adminNavLinks = [
  { href: '/dashboard/financial-dashboard', icon: <TrendingUp className="mr-3 h-5 w-5" />, label: 'Dashboard Financiero' },
  { href: '/dashboard/operations-center', icon: <Briefcase className="mr-3 h-5 w-5" />, label: 'Centro de Operaciones' },
  { href: '/dashboard/formalization-review', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Revisión de Formalización', notificationCount: 0 },
  { href: '/dashboard/admin/calendar', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Calendario Global' },
  { href: '/dashboard/admin/user-management', icon: <Users className="mr-3 h-5 w-5" />, label: 'Gestión de Usuarios' },
  { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
  { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
];

// --- Links para otras vistas de Rol ---
const roleSpecificLinks: Record<Role, { href: string; icon: ReactNode; label: string }[]> = {
  superadmin: adminNavLinks,
  admin: adminNavLinks,
  patient: [
    { href: '/dashboard/patient-panel', icon: <LayoutDashboard className="mr-3 h-5 w-5" />, label: 'Panel Principal' },
    { href: '/dashboard/book-appointment', icon: <CalendarPlus className="mr-3 h-5 w-5" />, label: 'Agendar Cita' },
    { href: '/dashboard/my-appointments', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Mis Citas' },
    { href: '/dashboard/my-plan', icon: <FileCheck2 className="mr-3 h-5 w-5" />, label: 'Mi Plan de Pago' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
    { href: '/dashboard/profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
  ],
  vendor: [
    { href: '/dashboard/vendor-panel', icon: <Store className="mr-3 h-5 w-5" />, label: 'Panel de Vendedor' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
    { href: '/dashboard/seller-profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' } 
  ],
  doctor: [
    { href: '/dashboard/doctor-panel', icon: <LayoutDashboard className="mr-3 h-5 w-5" />, label: 'Mi Panel' },
    { href: '/dashboard/doctor-schedule', icon: <Calendar className="mr-3 h-5 w-5" />, label: 'Mi Agenda' },
    { href: '/dashboard/doctor-profile', icon: <User className="mr-3 h-5 w-5" />, label: 'Mi Perfil' },
    { href: '/dashboard/refer', icon: <Gift className="mr-3 h-5 w-5" />, label: 'Refiere y Gana' },
  ],
  // Fallback or default roles
  guest: [],
  assistant: [],
  corporate: [],
};


// --- Selector de Vistas de Rol ---
const RoleViewSwitcher = ({ currentView, setView, onLinkClick }: { currentView: Role, setView: (role: Role) => void, onLinkClick?: () => void }) => {
  const roles: { id: Role; label: string; icon: ReactNode }[] = [
    { id: 'admin', label: 'Panel de Admin', icon: <ShieldCheck className="mr-3 h-5 w-5" /> },
    { id: 'patient', label: 'Panel de Cliente', icon: <UserSquare className="mr-3 h-5 w-5" /> },
    { id: 'vendor', label: 'Panel de Vendedor', icon: <Store className="mr-3 h-5 w-5" /> },
    { id: 'doctor', label: 'Panel de Doctor', icon: <Stethoscope className="mr-3 h-5 w-5" /> },
  ];

  const handleSetView = (role: Role) => {
    setView(role);
    if(onLinkClick) onLinkClick();
  }

  return (
    <div className="mt-6 pt-4 border-t">
        <h3 className="px-4 mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Vistas de Rol</h3>
        <nav className="space-y-1">
            {roles.map((role) => (
                <button key={role.id} onClick={() => handleSetView(role.id)} className={cn(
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

const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => {
    const { user, userProfile, logout: logOut, impersonatedUser, isSuperAdmin, isAdmin, stopImpersonating } = useAuth();
    const { viewRole, setViewRole } = useDashboard();
    const router = useRouter();
    const pathname = usePathname();

    if (!userProfile) return null;

    const displayedProfile = impersonatedUser || userProfile;

    const userName = displayedProfile?.nombre || user?.email?.split('@')[0] || 'Usuario';
    let userRoleDisplay: string = displayedProfile?.role || 'invitado';

    if (impersonatedUser) {
        userRoleDisplay = `Cliente (Suplantado)`;
    } else if (isSuperAdmin) {
        userRoleDisplay = 'Super Admin';
    } else if (isAdmin) {
        userRoleDisplay = 'Administrador';
    }

    const canSwitchRoles = (isSuperAdmin || isAdmin) && !impersonatedUser;

    const handleSetViewRole = (newRole: Role) => {
      if (impersonatedUser) stopImpersonating();
      setViewRole(newRole);
      const targetPath = roleRootPaths[newRole];
      router.push(targetPath);
      if (onLinkClick) onLinkClick();
  };

   const navLinks = canSwitchRoles
    ? roleSpecificLinks[viewRole] 
    : roleSpecificLinks[(displayedProfile?.role as Role)] || [];

    return (
        <div className="flex h-full flex-col">
            <div className="h-16 flex items-center px-6 border-b">
                <Link href="/dashboard" onClick={onLinkClick} className="flex items-center gap-2 font-bold text-primary">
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
                        <SidebarLink key={link.href} {...link} currentPath={pathname} onClick={onLinkClick} />
                    ))}
                </nav>
                {canSwitchRoles && <RoleViewSwitcher currentView={viewRole} setView={handleSetViewRole} onLinkClick={onLinkClick} />}
            </div>
            <div className="p-4 border-t">
                <Button onClick={() => { logOut(); if (onLinkClick) onLinkClick(); }} variant="ghost" className="w-full justify-start text-muted-foreground">
                    <LogOut className="mr-3 h-5 w-5" />
                    Cerrar Sesión
                </Button>
            </div>
        </div>
    );
};


// --- Layout Principal ---
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, userProfile, loading: authLoading, impersonatedUser, stopImpersonating, realUserProfile } = useAuth();
  const [viewRole, setViewRole] = useState<Role>('admin');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (impersonatedUser) {
        setViewRole('patient');
    } else if (userProfile) {
        const userActualRole = userProfile.role as Role;
        if (roleSpecificLinks[userActualRole]) {
          setViewRole(userActualRole);
        } else {
          setViewRole('guest');
        }
    }
  }, [impersonatedUser, userProfile]);
  
  useEffect(() => {
    if (authLoading || !userProfile) return;
    
    if (!(userProfile.role === 'admin' || userProfile.role === 'superadmin') && pathname.includes('/admin')) {
      console.warn(`Acceso denegado para rol '${userProfile.role}' a la ruta '${pathname}'. Redirigiendo.`);
      router.replace(roleRootPaths[userProfile.role as Role] || '/dashboard');
      return;
    }

  }, [pathname, userProfile, authLoading, router]);

  if (authLoading || !userProfile) {
    return <FullScreenLoader />;
  }

  return (
    <DashboardContext.Provider value={{ viewRole, setViewRole }}>
      <div className="flex min-h-screen bg-secondary">
        <aside className="w-72 bg-background border-r flex-col hidden lg:flex">
          <SidebarContent />
        </aside>

        <main className="flex-1 flex flex-col">
          {impersonatedUser && realUserProfile && (
              <ImpersonationBar adminName={realUserProfile.nombre || 'Admin'} stopImpersonating={stopImpersonating} />
          )}
           <header className="bg-background border-b flex items-center px-4 sm:px-6 justify-between lg:justify-end h-16">
                <div className="lg:hidden">
                    <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 w-72">
                           <SidebarContent onLinkClick={() => setMobileMenuOpen(false)} />
                        </SheetContent>
                    </Sheet>
                </div>
           </header>
          <div className="flex-1 p-4 sm:p-6 overflow-auto">
            <Toaster position="bottom-right" />
            {children}
          </div>
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
