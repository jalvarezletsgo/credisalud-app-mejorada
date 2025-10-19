'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart, DollarSign, GitCommit, Tractor, CalendarClock, Target, PlusCircle, User, Loader2, TrendingUp } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import type { UserProfile } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';


const mockGardenStats = {
  totalHarvest: 125.50,
  plantsInGarden: 12,
  openFlowers: 3,
};

// --- Subcomponente para el estado del plan ---
const getPlanStatusBadge = (status: string) => {
    switch (status) {
        case 'Sin Plan': return <Badge variant="secondary">{status}</Badge>;
        case 'Propuesta Enviada': return <Badge variant="default" className="bg-blue-100 text-blue-800">{status}</Badge>;
        case 'Plan Activo': return <Badge variant="default" className="bg-green-100 text-green-800">{status}</Badge>;
        default: return <Badge>{status}</Badge>;
    }
}


// --- Componente principal del Panel de Vendedor ---
export default function VendorOverviewPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const userName = userProfile?.nombre || 'Vendedor';

  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });
  const [referrals, setReferrals] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Effect para cargar los referidos ---
  useEffect(() => {
    if (!userProfile?.uid) return;

    setLoading(true);
    const referralsQuery = query(
        collection(db, 'profiles'),
        where('referrerId', '==', userProfile.uid),
        orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(referralsQuery, (snapshot) => {
        const fetchedReferrals = snapshot.docs.map(doc => {
            const data = doc.data() as Omit<UserProfile, 'id'>;
            // TODO: En el futuro, aquí se harían sub-consultas para obtener el estado real del plan
            return {
                id: doc.id,
                ...data,
                planStatus: 'Sin Plan' // Valor por defecto
            };
        });
        setReferrals(fetchedReferrals);
        setLoading(false);
    }, (error) => {
        console.error("Error fetching referrals:", error);
        toast({ variant: 'destructive', title: 'Error de Carga', description: 'No se pudieron cargar tus referidos.' });
        setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile?.uid, toast]);


  const handlePlantSeed = () => {
    if (!userProfile) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo identificar al vendedor.' });
      return;
    }
    if (!newClient.name || !newClient.email) {
      toast({ variant: 'destructive', title: 'Campos requeridos', description: 'Por favor, introduce al menos el nombre y el correo.' });
      return;
    }

    // TODO: Implementar la creación del usuario en Firebase Auth y Firestore
    console.log("Registrando nuevo cliente:", { ...newClient, referrerId: userProfile.uid });
    
    toast({ title: "¡Semilla Plantada!", description: `${newClient.name} ha sido añadido a tu jardín.` });
    setNewClient({ name: '', email: '', phone: '' }); // Reset form
  };

  return (
    <div className="space-y-8">
      {/* Cabecera */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center gap-4"><Tractor className="h-10 w-10 text-primary" />
            <div><h1 className="text-3xl font-bold">Tu Jardín de Clientes</h1><p className="text-muted-foreground">¡Bienvenido, {userName}! Cuida tus plantas, hazlas florecer y cosecha tus recompensas.</p></div>
        </div>
      </div>

      {/* Estado del Jardín */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Estado de tu Jardín</h2>
        <div className="grid gap-6 md:grid-cols-3">
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Cosecha Total</CardTitle><DollarSign className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${mockGardenStats.totalHarvest.toFixed(2)}</div><p className="text-xs text-muted-foreground">Comisiones generadas.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Plantas en tu Jardín</CardTitle><User className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{referrals.length}</div><p className="text-xs text-muted-foreground">Clientes que has referido.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Tasa de Cierre (Flores)</CardTitle><TrendingUp className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{mockGardenStats.openFlowers} / {referrals.length}</div><p className="text-xs text-muted-foreground">Planes activos vs. referidos.</p></CardContent></Card>
        </div>
      </div>

      {/* Acciones de Cuidado con Modal */}
       <div>
        <h2 className="text-2xl font-semibold mb-4">Acciones de Cuidado</h2>
        <Card>
            <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Acción Principal</h3>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="lg"><PlusCircle className="mr-2 h-5 w-5" />Plantar una Nueva Semilla (Registrar Cliente)</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Plantar una Nueva Semilla</AlertDialogTitle>
                      <AlertDialogDescription>Introduce los datos del nuevo cliente. Quedará registrado en tu jardín y podrás empezar a cultivar la relación.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2"><Label htmlFor="client-name">Nombre y Apellido</Label><Input id="client-name" placeholder="Ej: Carolina Lagos" value={newClient.name} onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}/></div>
                      <div className="space-y-2"><Label htmlFor="client-email">Correo Electrónico</Label><Input id="client-email" type="email" placeholder="Ej: carolina.lagos@email.com" value={newClient.email} onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}/></div>
                      <div className="space-y-2"><Label htmlFor="client-phone">Teléfono (Opcional)</Label><Input id="client-phone" placeholder="Ej: +56 9 1234 5678" value={newClient.phone} onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}/></div>
                    </div>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={handlePlantSeed}>Plantar Semilla</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
      </div>

      {/* Resumen de tus Plantas (Referidos) */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Mis Plantas en Crecimiento (Referidos)</h2>
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Planta (Cliente)</TableHead>
                        <TableHead>Credi-Pulso</TableHead>
                        <TableHead>Estado del Plan</TableHead>
                        <TableHead>Fecha de Plantación</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                         <TableRow><TableCell colSpan={5} className="h-24 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
                    ) : referrals.length > 0 ? (
                        referrals.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">{user.nombre} {user.apellido}</TableCell>
                                <TableCell>{user.crediPulse || 0} pts</TableCell>
                                <TableCell>{getPlanStatusBadge((user as any).planStatus)}</TableCell>
                                <TableCell>{format(user.createdAt.toDate(), 'd MMM yyyy', { locale: es })}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm">Ver Detalles</Button>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow><TableCell colSpan={5} className="h-24 text-center">Aún no has plantado ninguna semilla. ¡Registra a tu primer cliente!</TableCell></TableRow>
                    )}
                </TableBody>
            </Table>
        </Card>
      </div>
    </div>
  );
}
