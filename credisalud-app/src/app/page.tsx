import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4 text-blue-900">Bienvenido a CrediSalud</h1>
        <p className="text-lg mb-8 text-gray-600">Tu salud, nuestra prioridad. Accede a un ecosistema de bienestar.</p>
        <div className="space-x-4">
          <Button asChild size="lg">
            <Link href="/login">Iniciar Sesión</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/signup">Registrarse</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
