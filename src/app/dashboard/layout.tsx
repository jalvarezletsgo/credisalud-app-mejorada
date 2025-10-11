'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import Link from 'next/link';
import { 
  HeartPulse, 
  LogOut, 
  LayoutDashboard, 
  Calendar, 
  User, 
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SidebarLink = ({ href, icon, label, currentPath }: { href: string; icon: React.ReactNode; label: string; currentPath: string }) => {
  const isActive = currentPath === href || (href !== '/dashboard' && currentPath.startsWith(href));
  return (
    <Link href={href}>
      <span className={cn(
        "flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors",
        isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent'
      )}>
        {icon}
        {label}
      </span>
    </Link>
  );
};


export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, userProfile, loading, isAdmin, logOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user || !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
      </div>
    );
  }

  const userName = userProfile.firstName || user.email?.split('@')[0] || 'Usuario';

  return (
    <div className="flex min-h-screen bg-secondary">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r flex flex-col">
        <div className="h-16 flex items-center px-6 border-b">
           <Link href="/dashboard" className="flex items-center gap-2 font-bold text-primary">
            <HeartPulse className="h-7 w-7" />
            <span className="text-xl">CrediSalud</span>
          </Link>
        </div>
        <div className="flex-1 p-4 space-y-2">
           <div className="px-4 mb-4">
            <p className="font-semibold text-foreground">{userName}</p>
            <p className="text-sm text-muted-foreground">{isAdmin ? 'Admin' : 'Paciente'}</p>
          </div>
          <nav className="space-y-1">
            <SidebarLink href="/dashboard" icon={<LayoutDashboard className="mr-3 h-5 w-5" />} label="Dashboard" currentPath={pathname} />
            <SidebarLink href="/dashboard/my-appointments" icon={<Calendar className="mr-3 h-5 w-5" />} label="Mis Citas" currentPath={pathname} />
            {isAdmin && (
               <SidebarLink href="/dashboard/admin/appointments" icon={<ShieldCheck className="mr-3 h-5 w-5" />} label="Gestión Citas" currentPath={pathname} />
            )}
            <SidebarLink href="/dashboard/profile" icon={<User className="mr-3 h-5 w-5" />} label="Mi Perfil" currentPath={pathname} />
          </nav>
        </div>
        <div className="p-4 border-t">
          <Button onClick={logOut} variant="ghost" className="w-full justify-start text-muted-foreground">
            <LogOut className="mr-3 h-5 w-5" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-background border-b flex items-center px-6 justify-end">
            {/* Header content can go here, e.g. search bar or user menu */}
        </header>
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
