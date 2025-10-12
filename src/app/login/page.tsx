'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const { signInWithGoogle, signInWithEmail } = useAuth(); // Asumimos que estas funciones existen en tu hook

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      // El hook AuthContext se encargará de la redirección
    } catch (error) {
      console.error("Error during Google Sign-In: ", error);
      // Aquí podrías mostrar un mensaje de error al usuario
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      await signInWithEmail(email);
      // Aquí podrías mostrar un mensaje de confirmación
      alert('¡Revisa tu correo! Te hemos enviado un enlace mágico para iniciar sesión.');
    } catch (error) {
      console.error("Error during Email Sign-In: ", error);
      alert('Hubo un error al enviar el enlace. Por favor, intenta de nuevo.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-xl"
      >
        <div className="text-center">
            <Link href="/" className="inline-block mb-4">
                <Image src="/logo.png" alt="CrediSalud Logo" width={150} height={40} />
            </Link>
            <h2 className="text-2xl font-bold text-slate-800">Bienvenido de vuelta</h2>
            <p className="text-slate-600">Elige tu método de ingreso preferido.</p>
        </div>

        {/* Google Sign-In */}
        <Button 
          variant="outline" 
          className="w-full text-lg py-6 flex items-center justify-center gap-3 border-2 hover:bg-slate-100 transition-all"
          onClick={handleGoogleSignIn}
        >
          <Image src="/google-logo.svg" alt="Google Logo" width={24} height={24} />
          <span className="font-semibold">Continuar con Google</span>
        </Button>

        <div className="relative">
            <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">O continúa con tu email</span>
            </div>
        </div>

        {/* Email Magic Link Sign-In */}
        <form onSubmit={handleEmailSignIn} className="space-y-4">
            <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                    id="email"
                    type="email"
                    placeholder="tu.correo@ejemplo.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-12 text-base"
                />
            </div>
            <Button type="submit" className="w-full text-lg py-6 bg-emerald-500 hover:bg-emerald-600">
                Enviar Link Mágico
            </Button>
        </form>
      </motion.div>
    </div>
  );
}
