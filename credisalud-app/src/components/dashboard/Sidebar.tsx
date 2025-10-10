'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useFirebase } from "@/app/providers"; // Importar el hook de Firebase
import { cn } from "@/lib/utils"
import { UserIcon, LayoutDashboardIcon, UsersIcon } from "@/components/icons";

// --- Definición de Links ---
const adminNavLinks = [
  { href: "/perfil", label: "Mi Perfil de Admin", icon: UserIcon },
  { href: "/admin/users", label: "Gestión de Usuarios", icon: UsersIcon },
];

const roleViews = [
  { href: "/admin", label: "Panel de Admin", icon: LayoutDashboardIcon },
  { href: "/dashboard/client", label: "Panel de Cliente", icon: LayoutDashboardIcon },
  // Agrega aquí más vistas si es necesario en el futuro
  // { href: "/dashboard/vendor", label: "Panel de Vendedor", icon: LayoutDashboardIcon },
  // { href: "/dashboard/doctor", label: "Panel de Doctor", icon: LayoutDashboardIcon },
];

const clientNavLinks = [
    { href: "/perfil", label: "Mi Perfil", icon: UserIcon },
    { href: "/dashboard/client", label: "Mi Panel de Cliente", icon: LayoutDashboardIcon },
]

export const Sidebar = () => {
  const pathname = usePathname();
  const { user } = useFirebase(); // Obtener el usuario del contexto

  // Si no hay usuario, no mostrar nada (o un esqueleto de carga)
  if (!user) {
    return null;
  }

  const isAdmin = user.role === 'admin';

  const renderLink = (link: any, index: number) => {
    const isActive = pathname === link.href;
    return (
        <Link
            key={index}
            href={link.href}
            className={cn(
                "flex items-center px-3 py-2 text-gray-700 rounded-md text-sm font-medium",
                isActive ? "bg-gray-200 text-gray-900" : "hover:bg-gray-100 hover:text-gray-900"
            )}
        >
            <link.icon className="mr-3 h-5 w-5 text-gray-500" />
            <span>{link.label}</span>
        </Link>
    );
  }

  return (
    <aside className="hidden w-64 bg-white border-r h-full flex-col lg:flex">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">{user.displayName || user.email}</h2>
        <p className="text-sm text-gray-500 capitalize">{user.role}</p>
      </div>
      <nav className="flex-grow p-4 space-y-4">
        {isAdmin ? (
          // --- Menú para Administradores ---
          <>
            <div>{adminNavLinks.map(renderLink)}</div>
            <div>
                <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vistas de Rol</h3>
                <div className="mt-2 space-y-1">
                    {roleViews.map(renderLink)}
                </div>
            </div>
          </>
        ) : (
          // --- Menú para Clientes/Otros ---
          <div>{clientNavLinks.map(renderLink)}</div>
        )}
      </nav>
    </aside>
  );
}
