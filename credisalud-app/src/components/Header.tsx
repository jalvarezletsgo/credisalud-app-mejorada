'use client'

import Link from "next/link";
import Image from "next/image";
import { useFirebase } from "@/app/providers"; // 1. Importar useFirebase

const SearchIcon = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
    </svg>
);

const UserIcon = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
);

const Logo = () => (
    <Image
        src="/logo.png"
        alt="Credisalud Logo"
        width={92}
        height={28}
    />
);

export const Header = () => {
  const { user, signOut } = useFirebase() || {}; // 2. Obtener user y signOut

  return (
    <header className="bg-white shadow-sm sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
              <div className="flex-shrink-0">
                  <Link href="/">
                      <Logo />
                  </Link>
              </div>
              
              <div className="flex-1 flex justify-center px-2 lg:ml-6 lg:justify-center">
                  <div className="max-w-lg w-full lg:max-w-xs">
                      <label htmlFor="search" className="sr-only">Buscar</label>
                      <div className="relative text-gray-400 focus-within:text-gray-600">
                          <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                              <SearchIcon className="h-5 w-5" />
                          </div>
                          <input
                              id="search"
                              className="block w-full bg-white py-2 pl-10 pr-3 border border-gray-300 rounded-md leading-5 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:placeholder-gray-400 sm:text-sm"
                              placeholder="Buscar especialidades, médicos, productos..."
                              type="search"
                              name="search"
                          />
                      </div>
                  </div>
              </div>

              {/* 3. Lógica condicional para los botones */}
              <div className="hidden lg:flex lg:items-center lg:space-x-4">
                  { user ? (
                      <>
                          <Link href="/dashboard/client" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                              <UserIcon className="h-5 w-5 mr-1"/>
                              Mi Perfil
                          </Link>
                          <button onClick={signOut} className="text-sm font-medium text-gray-700 hover:text-blue-600">
                              Cerrar Sesión
                          </button>
                      </>
                  ) : (
                      <Link href="/login" className="flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                          <UserIcon className="h-5 w-5 mr-1"/>
                          Iniciar Sesión
                      </Link>
                  )}
              </div>
          </div>
      </div>
    </header>
  );
}
