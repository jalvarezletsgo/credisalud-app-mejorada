'use client'

import { useFirebase } from '@/app/providers'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from "firebase/firestore";
import Link from 'next/link'

// --- Iconos --- 
const CameraIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
);

const ClipboardIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
  </svg>
);

const ArrowLeftIcon = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 19-7-7 7-7"/>
    <path d="M19 12H5"/>
  </svg>
);


// --- Componente Principal --- 
export default function PerfilPage() {
  const { auth, db } = useFirebase();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState({ name: '', lastName: '', phone: '', age: '', height: '', weight: '', referralCode: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            name: data.name || '',
            lastName: data.lastName || '',
            phone: data.phone || '',
            age: data.age || '',
            height: data.height || '',
            weight: data.weight || '',
            referralCode: data.referralCode || ''
          });
        }
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth, db, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setProfile(prev => ({ ...prev, [id]: value }));
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, profile, { merge: true });
      alert('¡Perfil actualizado!');
    } catch (error) {
      console.error("Error al guardar el perfil:", error);
      alert('No se pudo actualizar el perfil.');
    }
    setSaving(false);
  };
  
  const copyReferralCode = () => {
    navigator.clipboard.writeText(profile.referralCode).then(() => {
      alert('¡Código de referido copiado al portapapeles!');
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Cargando Perfil...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center">
          <Link href="/dashboard">
              <Button variant="outline" size="icon">
                  <ArrowLeftIcon className="h-4 w-4" />
              </Button>
          </Link>
          <h1 className="text-xl font-semibold ml-4">Mi Perfil</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                   <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center"></div>
                    <button className="absolute bottom-0 right-0 bg-white rounded-full p-1 border shadow-sm"><CameraIcon className="h-5 w-5 text-gray-600" /></button>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{profile.name} {profile.lastName}</h2>
                    <p className="text-sm text-muted-foreground">Administra tu información. Tu correo es {user?.email}</p>
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-4 border-b pb-2">Datos Personales</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><Label htmlFor="name">Nombre</Label><Input id="name" value={profile.name} onChange={handleInputChange} /></div>
                  <div><Label htmlFor="lastName">Apellido</Label><Input id="lastName" value={profile.lastName} onChange={handleInputChange} /></div>
                  <div><Label htmlFor="phone">Teléfono</Label><Input id="phone" value={profile.phone} onChange={handleInputChange} placeholder="Ej: 0412-1234567" /></div>
                  <div><Label htmlFor="age">Edad (años)</Label><Input id="age" value={profile.age} onChange={handleInputChange} type="number" /></div>
                  <div><Label htmlFor="height">Estatura (cm)</Label><Input id="height" value={profile.height} onChange={handleInputChange} type="number" /></div>
                  <div><Label htmlFor="weight">Peso (Kg)</Label><Input id="weight" value={profile.weight} onChange={handleInputChange} type="number" /></div>
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 p-6 flex justify-end space-x-2">
                <Button variant="ghost">Cancelar</Button>
                <Button onClick={handleSaveProfile} disabled={saving}>{saving ? 'Guardando...' : 'Guardar Cambios'}</Button>
              </CardFooter>
            </Card>

            <div className="mt-8"></div>

            <Card>
                <CardHeader>
                    <CardTitle>Tu ADN de Ventas (Código de Referido)</CardTitle>
                    <CardDescription>Comparte este código con amigos y familiares. Cuando lo usen, ¡ambos obtendrán beneficios!</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-3 bg-gray-100 rounded-md">
                        <span className="text-2xl font-mono tracking-widest">{profile.referralCode || '...'}</span>
                        <Button variant="outline" size="icon" onClick={copyReferralCode} aria-label="Copiar código">
                            <ClipboardIcon className="h-5 w-5" />
                        </Button>
                    </div>
                </CardContent>
            </Card>

        </div>
      </main>
    </div>
  );
}
