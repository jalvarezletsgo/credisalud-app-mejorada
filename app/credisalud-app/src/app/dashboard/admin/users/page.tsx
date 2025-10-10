
'use client'

import { useState, useEffect, useCallback, useMemo } from 'react';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import { getFunctions, httpsCallable } from "firebase/functions";
import { useFirebase } from '@/app/providers';
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/alert-dialog"

import { Loader2, UserPlus, Search, Trash2, Pencil, User, CreditCard, Calendar, AlertTriangle } from 'lucide-react';

// --- Tipos y Constantes ---
interface UserProfile {
  uid: string;
  nombre?: string; 
  apellido?: string;
  email: string;
  telefono?: string;
  role: string;
  specialty?: string;
};

interface Appointment {
    id: string;
    doctorName: string;
    appointmentDate: {
        seconds: number;
    };
    status: string;
};

const ROLES = ['client', 'doctor', 'admin', 'seller'];
const ALL_ROLES = ['Todos', ...ROLES];

// Función para formatear la fecha del timestamp
const formatDate = (timestamp: { seconds: number }) => {
  if (!timestamp?.seconds) return 'Fecha inválida';
  const date = new Date(timestamp.seconds * 1000);
  return date.toLocaleDateString('es-VE', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
  });
}

const userDisplayName = (user: Partial<UserProfile>) => {
    const fullName = `${user.nombre || ''} ${user.apellido || ''}`.trim();
    return fullName || user.email || 'Usuario sin identificar';
}

export default function UserManagementPage() {
  const { firestore, functions } = useFirebase();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Todos');
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalInEditMode, setIsModalInEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [editedUser, setEditedUser] = useState<Partial<UserProfile>>({});
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [userAppointments, setUserAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [activeTab, setActiveTab] = useState("perfil");

  const fetchUsers = useCallback(async () => {
    if (!firestore) return;
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(firestore, 'profiles'));
      const usersList = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile));
      setUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  }, [firestore]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    let result = users;

    if (roleFilter !== 'Todos') {
      result = result.filter(user => user.role === roleFilter);
    }

    if (searchTerm) {
      const lowercasedFilter = searchTerm.toLowerCase();
      result = result.filter(user =>
        (user.nombre || '').toLowerCase().includes(lowercasedFilter) ||
        (user.apellido || '').toLowerCase().includes(lowercasedFilter) ||
        user.email.toLowerCase().includes(lowercasedFilter)
      );
    }
    return result;
  }, [searchTerm, roleFilter, users]);


  const fetchAppointments = useCallback(async () => {
      if (activeTab === 'citas' && currentUser && firestore) {
          setLoadingAppointments(true);
          try {
              const q = query(collection(firestore, "appointments"), where("patientUid", "==", currentUser.uid));
              const querySnapshot = await getDocs(q);
              const appointmentsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
              setUserAppointments(appointmentsList.sort((a,b) => b.appointmentDate.seconds - a.appointmentDate.seconds));
          } catch (error) {
              console.error("Error fetching appointments:", error);
              setUserAppointments([]);
              toast.error("No se pudieron cargar las citas del usuario.");
          }
          setLoadingAppointments(false);
      }
  }, [activeTab, currentUser, firestore]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleOpenModal = (user: UserProfile) => {
    setCurrentUser(user);
    setEditedUser(user);
    setIsModalInEditMode(false);
    setActiveTab('perfil');
    setUserAppointments([]);
    setIsModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentUser(null);
  };

  const handleUserUpdate = async () => {
    if (!firestore || !currentUser) return;
    const userDocRef = doc(firestore, 'profiles', currentUser.uid);
    try {
      await updateDoc(userDocRef, { ...editedUser });
      toast.success("¡Usuario actualizado con éxito!");
      setUsers(users.map(u => u.uid === currentUser.uid ? { ...u, ...editedUser } as UserProfile : u));
      setIsModalInEditMode(false);
      setCurrentUser({ ...currentUser, ...editedUser } as UserProfile); 
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Error al actualizar el usuario.");
    }
  };

  const handleDeleteUser = async () => {
      if (!functions || !currentUser) return;
      setIsDeleting(true);
      try {
          const deleteUserFunction = httpsCallable(functions, 'deleteUser');
          await deleteUserFunction({ uid: currentUser.uid });
          toast.success("Usuario eliminado permanentemente.");
          setUsers(users.filter(u => u.uid !== currentUser.uid));
          handleCloseModal();
      } catch (error: any) {
          console.error("Error deleting user:", error);
          toast.error("Error al eliminar usuario", { description: error.message });
      }
      setIsDeleting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
        <Button disabled> <UserPlus className="mr-2 h-4 w-4" /> Añadir Usuario </Button>
      </div>

      <Tabs value={roleFilter} onValueChange={setRoleFilter}>
        <TabsList>
          {ALL_ROLES.map(role => (
            <TabsTrigger key={role} value={role} className="capitalize">{role}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          placeholder="Buscar por nombre, apellido o correo..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Correo Electrónico</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></TableCell></TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center h-24">No se encontraron usuarios.</TableCell></TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.uid} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{userDisplayName(user)}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${user.role?.includes('admin') ? 'bg-purple-100 text-purple-800' : user.role?.includes('doctor') ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                      {user.role || 'Sin rol'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => handleOpenModal(user)}>
                      Ver/Gestionar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {currentUser && (
        <AlertDialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <AlertDialogContent className="max-w-3xl">
                <AlertDialogHeader>
                    <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-xl">
                                {currentUser.nombre?.charAt(0) || ''}{currentUser.apellido?.charAt(0) || ''}
                            </div>
                            <div>
                                <AlertDialogTitle className="text-2xl">{userDisplayName(currentUser)}</AlertDialogTitle>
                                <AlertDialogDescription>{currentUser.email}</AlertDialogDescription>
                            </div>
                        </div>
                         <AlertDialogCancel className="mt-0" onClick={handleCloseModal}>X</AlertDialogCancel>
                    </div>
                </AlertDialogHeader>
                
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                  <TabsList>
                    <TabsTrigger value="perfil"><User className="mr-2 h-4 w-4"/> Perfil y Rol</TabsTrigger>
                    <TabsTrigger value="citas"><Calendar className="mr-2 h-4 w-4"/> Citas</TabsTrigger>
                    <TabsTrigger value="planes" disabled><CreditCard className="mr-2 h-4 w-4"/> Planes y Pagos</TabsTrigger>
                  </TabsList>

                  <TabsContent value="perfil" className="mt-4">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4 p-4 border rounded-lg bg-background">
                            <h3 className="font-semibold text-lg">Datos Personales</h3>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Nombre</label>
                                <Input value={editedUser.nombre || ''} disabled={!isModalInEditMode} onChange={e => setEditedUser({...editedUser, nombre: e.target.value})} />
                            </div>
                             <div className="space-y-2">
                                <label className="text-sm font-medium">Apellido</label>
                                <Input value={editedUser.apellido || ''} disabled={!isModalInEditMode} onChange={e => setEditedUser({...editedUser, apellido: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Teléfono</label>
                                <Input value={editedUser.telefono || ''} disabled={!isModalInEditMode} onChange={e => setEditedUser({...editedUser, telefono: e.target.value})}/>
                            </div>
                        </div>
                        <div className="space-y-4 p-4 border rounded-lg bg-background">
                            <h3 className="font-semibold text-lg">Gestión de Acceso</h3>
                             <div className="space-y-2">
                                <label className="text-sm font-medium">Rol del Usuario</label>
                                <select value={editedUser.role || ''} disabled={!isModalInEditMode} onChange={e => setEditedUser({...editedUser, role: e.target.value})} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md bg-white disabled:bg-gray-100">
                                    {ROLES.map(role => <option key={role} value={role} className="capitalize">{role}</option>)}
                                </select>
                             </div>
                            
                            <h3 className="font-semibold text-lg mt-6 text-destructive">Zona de Peligro</h3>
                            <div className="p-4 rounded-lg bg-destructive/10">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="destructive" disabled={!isModalInEditMode || isDeleting}>
                                      <Trash2 className="mr-2 h-4 w-4"/>
                                      Eliminar Usuario
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Esta acción no se puede deshacer. Esto eliminará permanentemente al usuario y sus datos de nuestros servidores.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction onClick={handleDeleteUser} disabled={isDeleting}>
                                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                        Sí, eliminar usuario
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              <p className="text-xs text-destructive mt-2">Esta acción es irreversible.</p>
                            </div>
                        </div>
                     </div>
                  </TabsContent>
                  <TabsContent value="citas" className="mt-4">
                    <div className="border rounded-lg max-h-96 overflow-y-auto">
                        {loadingAppointments ? (
                             <div className="p-6 text-center flex items-center justify-center"><Loader2 className="h-5 w-5 animate-spin mr-2"/>Cargando citas...</div>
                        ) : userAppointments.length === 0 ? (
                            <div className="p-6 text-center text-muted-foreground">Este usuario no tiene citas registradas.</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Doctor</TableHead>
                                        <TableHead>Fecha y Hora</TableHead>
                                        <TableHead>Estado</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {userAppointments.map(appt => (
                                        <TableRow key={appt.id}>
                                            <TableCell>{appt.doctorName}</TableCell>
                                            <TableCell>{formatDate(appt.appointmentDate)}</TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                                                    appt.status === 'agendada' ? 'bg-blue-100 text-blue-800' : 
                                                    appt.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                    appt.status === 'atendida' ? 'bg-indigo-100 text-indigo-800' :
                                                    appt.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {appt.status}
                                                </span>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                  </TabsContent>
                </Tabs>
                
                <AlertDialogFooter className="mt-6 pt-4 border-t">
                  {isModalInEditMode ? (
                      <>
                        <Button variant="ghost" onClick={() => {setIsModalInEditMode(false); setEditedUser(currentUser || {});}}>Cancelar</Button>
                        <Button onClick={handleUserUpdate}>Guardar Cambios</Button>
                      </>
                  ) : (
                      <>
                        <Button variant="outline" onClick={handleCloseModal}>Cerrar</Button>
                        <Button onClick={() => setIsModalInEditMode(true)}> <Pencil className="mr-2 h-4 w-4"/> Editar Perfil </Button>
                      </>
                  )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
