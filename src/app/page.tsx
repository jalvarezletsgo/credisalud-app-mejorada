'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function LandingPage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center"
      >
        <Image src="/logo.png" alt="CrediSalud Logo" width={200} height={50} />
        
        <h1 className="mt-8 text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight">
          Activa tu <span className="text-emerald-500">financiamiento médico</span> hoy.
        </h1>
        
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          Accede a los mejores especialistas y paga a tu ritmo. Tu bienestar no tiene por qué esperar.
        </p>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="mt-10"
      >
        <Button asChild size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 rounded-full px-8 py-6">
          <Link href="/login">
            Registrarme y Obtener Crédito
          </Link>
        </Button>
      </motion.div>
    </main>
  );
}
