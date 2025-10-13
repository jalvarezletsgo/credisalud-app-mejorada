'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { BarChart, DollarSign, GitCommit, Leaf, Sprout, Sun, Tractor, CalendarClock, Target, PlusCircle } from "lucide-react";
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

const mockGardenStats = {
  totalHarvest: 125.50,
  plantsInGarden: 12,
  openFlowers: 3,
};

const mockPlants = [
  { name: "Pedro Pérez", stage: "Semilla", plantingDate: "2024-08-15" },
  { name: "Ana García", stage: "Brote", plantingDate: "2024-08-10" },
  { name: "Luis Martínez", stage: "Flor Abierta", plantingDate: "2024-07-22" },
  { name: "María Rodríguez", stage: "Semilla", plantingDate: "2024-08-18" },
];

const initialDailyTasks = [
    { id: 1, time: "09:00 AM", description: "Revisar correos y planificar el día.", completed: true, points: 5 },
    { id: 2, time: "10:00 AM", description: "Publicar contenido en 3 redes sociales.", completed: false, points: 10 },
    { id: 3, time: "11:00 AM", description: "Contactar a 5 nuevos prospectos.", completed: false, points: 15 },
    { id: 4, time: "12:00 PM", description: "Seguimiento a 3 clientes existentes.", completed: false, points: 10 },
    { id: 5, time: "02:00 PM", description: "Agendar 1 cita de valoración.", completed: false, points: 20 },
    { id: 6, time: "03:00 PM", description: "Actualizar CRM con la información de hoy.", completed: false, points: 10 },
];

const getStageBadge = (stage: string) => {
    switch (stage) {
        case 'Semilla': return <Badge variant="secondary"><Leaf className="h-3 w-3 mr-1"/>{stage}</Badge>;
        case 'Brote': return <Badge variant="default" className="bg-green-100 text-green-800"><Sprout className="h-3 w-3 mr-1"/>{stage}</Badge>;
        case 'Flor Abierta': return <Badge variant="default" className="bg-pink-100 text-pink-800"><Sun className="h-3 w-3 mr-1"/>{stage}</Badge>;
        default: return <Badge>{stage}</Badge>;
    }
}

// --- Componente de Agenda Diaria ---
const DailyAgenda = () => {
    const [tasks, setTasks] = useState(initialDailyTasks);
    const handleTaskToggle = (taskId: number) => {
        setTasks(currentTasks => currentTasks.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task));
    };
    const completedTasks = tasks.filter(task => task.completed).length;
    const totalTasks = tasks.length;
    const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const totalPoints = tasks.reduce((sum, task) => task.completed ? sum + task.points : sum, 0);

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3"><CalendarClock className="h-6 w-6 text-primary" /><CardTitle className="text-2xl">Plan de Hoy</CardTitle></div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-amber-600"><Target className="h-5 w-5" /><span>{totalPoints} Puntos de Cumplimiento</span></div>
                </div>
                <CardDescription>Completa tus tareas diarias para alcanzar tus metas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <div className="flex justify-between items-center mb-2"><span className="text-sm text-muted-foreground">Progreso Diario</span><span className="text-sm font-bold">{completedTasks} / {totalTasks} Tareas</span></div>
                    <Progress value={progressPercentage} className="w-full" />
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {tasks.map(task => (
                        <div key={task.id} className="flex items-center p-3 rounded-lg bg-secondary/50">
                            <Checkbox id={`task-${task.id}`} checked={task.completed} onCheckedChange={() => handleTaskToggle(task.id)} className="mr-4" />
                            <div className="flex-1">
                                <label htmlFor={`task-${task.id}`} className={`font-medium ${task.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{task.description}</label>
                                <p className={`text-xs ${task.completed ? 'text-muted-foreground/80' : 'text-muted-foreground'}`}>{task.time}</p>
                            </div>
                            <span className={`font-bold text-sm ${task.completed ? 'text-green-500' : 'text-amber-500'}`}>+{task.points} pts</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

// --- Componente principal del Panel de Vendedor ---
export default function VendorGardenPage() {
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const userName = userProfile?.nombre || 'Vendedor';

  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '' });

  const handlePlantSeed = () => {
    if (!userProfile) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo identificar al vendedor.' });
      return;
    }
    if (!newClient.name || !newClient.email) {
      toast({ variant: 'destructive', title: 'Campos requeridos', description: 'Por favor, introduce al menos el nombre y el correo.' });
      return;
    }

    console.log("Registrando nuevo cliente:", { ...newClient, referrerId: userProfile.uid });
    // Lógica para crear el usuario en Firebase (Auth y Firestore) iría aquí.
    
    toast({ title: "¡Semilla Plantada!", description: `${newClient.name} ha sido añadido a tu jardín.` });
    setNewClient({ name: '', email: '', phone: '' }); // Reset form
  };

  return (
    <div className="space-y-8">
      {/* ... Cabecera y Agenda ... */}
       <div className="bg-white p-6 rounded-lg shadow-sm border">
        <div className="flex items-center gap-4"><Tractor className="h-10 w-10 text-primary" />
            <div><h1 className="text-3xl font-bold">Tu Jardín de Clientes</h1><p className="text-muted-foreground">¡Bienvenido, {userName}! Cuida tus plantas, hazlas florecer y cosecha tus recompensas.</p></div>
        </div>
      </div>
      <DailyAgenda />

      {/* Estado del Jardín */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Estado de tu Jardín</h2>
        <div className="grid gap-6 md:grid-cols-3">
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Cosecha Total</CardTitle><DollarSign className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">${mockGardenStats.totalHarvest.toFixed(2)}</div><p className="text-xs text-muted-foreground">Comisiones generadas.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Plantas en tu Jardín</CardTitle><GitCommit className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{mockGardenStats.plantsInGarden}</div><p className="text-xs text-muted-foreground">Clientes que has referido.</p></CardContent></Card>
           <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Flores Abiertas</CardTitle><BarChart className="h-5 w-5 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{mockGardenStats.openFlowers}</div><p className="text-xs text-muted-foreground">Acuerdos cerrados.</p></CardContent></Card>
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

      {/* Resumen de tus Plantas */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Resumen de tus Plantas</h2>
        <Card>
            <Table><TableHeader><TableRow><TableHead>Planta (Cliente)</TableHead><TableHead>Etapa de Crecimiento</TableHead><TableHead>Fecha de Plantación</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow></TableHeader>
                <TableBody>
                    {mockPlants.map((plant, index) => (
                        <TableRow key={index}>
                            <TableCell className="font-medium">{plant.name}</TableCell>
                            <TableCell>{getStageBadge(plant.stage)}</TableCell>
                            <TableCell>{plant.plantingDate}</TableCell>
                            <TableCell className="text-right"><Button variant="ghost" size="sm">Agendar Cita</Button></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
      </div>
    </div>
  );
}
