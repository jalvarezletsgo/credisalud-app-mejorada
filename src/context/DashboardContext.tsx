
'use client';
import { createContext, useContext } from 'react';

// --- Contexto y Hooks ---
export type Role = 'patient' | 'admin' | 'vendor' | 'doctor' | 'superadmin';

export const roleRootPaths: Record<Role, string> = {
    admin: '/dashboard/financial-dashboard',
    superadmin: '/dashboard/financial-dashboard',
    patient: '/dashboard/patient-panel',
    vendor: '/dashboard/vendor-panel',
    doctor: '/dashboard/doctor-panel',
};

interface DashboardContextType { 
    viewRole: Role; 
    setViewRole: (role: Role) => void; 
}

export const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
