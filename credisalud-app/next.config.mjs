/** @type {import('next').NextConfig} */
const nextConfig = {
  // Configuraciones que podríamos necesitar en el futuro:
  // reactStrictMode: true, (Ya es true por defecto en Next 14)

  // Habilitar la compilación de SWC para el reemplazo de Babel
  compiler: {
    // Aquí se pueden añadir configuraciones de SWC, por ejemplo, para styled-components si se usaran
  },

  // Configuraciones experimentales para estar a la vanguardia
  experimental: {
    // Habilitar acciones del servidor para una mutación de datos moderna
    serverActions: {
      allowedOrigins: [], // Se pueden especificar dominios para mayor seguridad
      bodySizeLimit: '2mb', // Ajustar si se esperan payloads grandes en las acciones
    },
    // Podríamos habilitar otras flags experimentales aquí a medida que las necesitemos
    // ppr: true, // Para Prerendering Parcial (cuando esté más maduro)
  },

  // Configuración para el manejo de imágenes
  images: {
    // Dominios remotos desde los que se permitirán cargar imágenes.
    // Esencial para perfiles de doctores, contenido generado por IA, etc.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
      // Se pueden añadir otros dominios según sea necesario
    ],
  },

  // Si se necesita reescribir, redirigir o añadir cabeceras personalizadas
  // async redirects() { return []; },
  // async rewrites() { return []; },
  // async headers() { return []; },
};

export default nextConfig;
