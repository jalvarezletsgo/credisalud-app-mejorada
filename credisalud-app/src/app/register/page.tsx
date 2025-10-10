'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFirebase } from '@/app/providers'
import { Button } from "@/components/ui/button"
import { GoogleIcon } from '@/components/icons'
import Link from 'next/link'
import Image from 'next/image'

export default function RegisterPage() {
  const { signInWithGoogle } = useFirebase();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      router.push('/dashboard');
    } catch (err) {
      setError("Error al crear la cuenta con Google.");
      console.error(err);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <Image src="/logo.png" alt="Logo de CrediSalud" width={50} height={50} className="mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Crea tu Cuenta en Segundos</h1>
          <p className="text-gray-500">Usa tu cuenta de Google para un acceso rápido y seguro.</p>
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}

        {/* Botón de Google */}
        <Button variant="outline" className="w-full text-lg py-6" onClick={handleGoogleSignIn}>
          <GoogleIcon className="w-5 h-5 mr-3" />
          Continuar con Google
        </Button>

        <p className="text-center text-sm text-gray-600">
          ¿Ya tienes una cuenta? 
          <Link href="/login" className="font-medium text-blue-600 hover:underline">
             Inicia Sesión
          </Link>
        </p>

      </div>
    </div>
  );
}
