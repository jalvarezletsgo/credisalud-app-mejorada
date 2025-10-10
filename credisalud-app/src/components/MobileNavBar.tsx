'use client'

import Link from 'next/link';

// --- Iconos (extraídos de diseños anteriores para consistencia) ---
const HomeIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const UserCircleIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="10" r="3" />
    <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
  </svg>
);

const QrCodeIcon = (props: any) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="8" y1="8" x2="8" y2="8"></line><line x1="12" y1="8" x2="12" y2="8"></line><line x1="16" y1="8" x2="16" y2="8"></line><line x1="8" y1="12" x2="8" y2="12"></line><line x1="12" y1="12" x2="16" y2="12"></line><line x1="8" y1="16" x2="12" y2="16"></line><line x1="16" y1="16" x2="16" y2="16"></line>
    </svg>
);

export const MobileNavBar = () => {
    return (
        <footer className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-40">
            <div className="flex justify-around items-center h-16">
                <Link href="/" className="flex flex-col items-center justify-center text-blue-600 w-full">
                    <HomeIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Inicio</span>
                </Link>
                
                <button className="flex flex-col items-center justify-center w-full transform -translate-y-4">
                    <div className="flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full text-white shadow-lg hover:bg-blue-700">
                        <QrCodeIcon className="w-8 h-8" />
                    </div>
                </button>
                
                <Link href="/perfil" className="flex flex-col items-center justify-center text-gray-500 w-full">
                    <UserCircleIcon className="w-6 h-6" />
                    <span className="text-xs font-medium">Perfil</span>
                </Link>
            </div>
        </footer>
    );
}
