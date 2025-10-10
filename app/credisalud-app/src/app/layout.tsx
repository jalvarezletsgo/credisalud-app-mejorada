
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { FirebaseProvider } from "./providers"; // Importando el nuevo proveedor

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "CrediSalud - Tu Ecosistema de Salud Inteligente",
  description: "Conectando pacientes y proveedores con el poder de la IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head />
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        {/* Envolviendo la aplicación con el proveedor de Firebase */}
        <FirebaseProvider>{children}</FirebaseProvider>
      </body>
    </html>
  );
}
