'use server';

// ESTE ARCHIVO QUEDA OBSOLETO.
// LA LÓGICA PARA OBTENER DOCTORES HA SIDO MOVIDA DIRECTAMENTE AL CLIENTE
// EN `specialist-selector.tsx` USANDO onSnapshot PARA MAYOR ROBUSTEZ.

// Se mantiene el archivo vacío para evitar errores de importación,
// pero su contenido ya no es utilizado por la aplicación.

export interface DoctorProfileForClient {
  id: string;
  nombre: string;
  apellido: string;
  imageUrl: string | null;
  city: string; 
  doctorInfo: {
      specialty: string;
      consultationPrice: number;
      clinicAddress?: string;
  };
}
