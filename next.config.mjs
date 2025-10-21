/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        port: '',
        pathname: '/v0/b/credisalud-agenda.appspot.com/**',
      },
       {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
       {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
       {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
      },
    ],
  },
  transpilePackages: ['firebase'],
};

export default nextConfig;
