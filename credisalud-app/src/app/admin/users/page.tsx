'use client'

import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import { getFunctions, httpsCallable } from "firebase/functions";
import { useFirebase } from '@/app/providers';

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlusIcon, SearchIcon, TrashIcon, Loader2, PencilIcon, UserCircleIcon, CreditCardIcon, CalendarIcon, AlertTriangle } from '@/components/icons';

// --- Tipos y Constantes ---
type User = {
  uid: string;
  nombre?: string; 
  apellido?: string;
  email: string;
  telefono?: string;
  role: string;
};

type Appointment = {
    id: string;
    doctorName: string;
    appointmentDate: {
        seconds: number;
    };
    status: string;
    paymentMethod: string;
};


const ROLES = [
  'Paciente', 'Recepcionista', 'Doctor', 'Admin', 
  'Prueba Paciente', 'Prueba Doctor', 'Prueba Admin', 'Prueba Vendedor'
];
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

export default function UserManagementPage() {
  const { firestore, functions } = useFirebase();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('Todos');
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalInEditMode, setIsModalInEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [editedUser, setEditedUser] = useState<Partial<User>>({});

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  
  const [userAppointments, setUserAppointments] = useState<Appointment[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [activeTab, setActiveTab] = useState("perfil");


  useEffect(() => {
    const fetchUsers = async () => {
      if (!firestore) {
        return;
      }
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(firestore, 'profiles'));
        const usersList = querySnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as User));
        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching users:", error);
        setUsers([]); 
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [firestore]);

  useEffect(() => {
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

    setFilteredUsers(result);
  }, [searchTerm, roleFilter, users]);

  useEffect(() => {
    const fetchAppointments = async () => {
        if (activeTab === 'citas' && currentUser && firestore) {
            setLoadingAppointments(true);
            try {
                // Ahora usamos `patientUid` para buscar las citas del usuario actual.
                const q = query(collection(firestore, "appointments"), where("patientUid", "==", currentUser.uid));
                const querySnapshot = await getDocs(q);
                const appointmentsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
                setUserAppointments(appointmentsList);
            } catch (error) {
                console.error("Error fetching appointments:", error);
                setUserAppointments([]);
            }
            setLoadingAppointments(false);
        }
    };

    fetchAppointments();
  }, [activeTab, currentUser, firestore]);

  const handleOpenModal = (user: User) => {
    setCurrentUser(user);
    setEditedUser(user);
    setIsModalInEditMode(false);
    setDeleteError('');
    setActiveTab('perfil'); // Siempre empezar en la pestaña de perfil
    setUserAppointments([]); // Limpiar citas anteriores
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
      setUsers(users.map(u => u.uid === currentUser.uid ? { ...u, ...editedUser } as User : u));
      setIsModalInEditMode(false);
      setCurrentUser({ ...currentUser, ...editedUser } as User); 
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  const handleDeleteUser = async () => {
      if (!functions || !currentUser) return;
      setIsDeleting(true);
      setDeleteError('');
      try {
          const deleteUserFunction = httpsCallable(functions, 'deleteUser');
          await deleteUserFunction({ uid: currentUser.uid });
          setUsers(users.filter(u => u.uid !== currentUser.uid));
          handleCloseModal();
      } catch (error: any) {
          console.error("Error deleting user:", error);
          setDeleteError(error.message || 'Ocurrió un error al eliminar.');
      }
      setIsDeleting(false);
  };

  const userDisplayName = (user: Partial<User>) => {
      const fullName = `${user.nombre || ''} ${user.apellido || ''}`.trim();
      return fullName || user.email || 'Usuario sin identificar';
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
        <Button> <UserPlusIcon className="mr-2 h-4 w-4" /> Añadir Usuario </Button>
      </div>

      <Tabs value={roleFilter} onValueChange={setRoleFilter}>
        <TabsList>
          {ALL_ROLES.map(role => (
            <TabsTrigger key={role} value={role}>{role}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        <Input
          placeholder="Buscar por nombre, apellido o correo..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Correo Electrónico</TableHead>
              <TableHead>Rol Actual</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center">Cargando...</TableCell></TableRow>
            ) : filteredUsers.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center">No se encontraron usuarios.</TableCell></TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">{userDisplayName(user)}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.role?.includes('Prueba') ? 'bg-yellow-100 text-yellow-800' : (user.role === 'patient' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800')}`}>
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
      </div>

      {isModalOpen && currentUser && (
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-3xl">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-xl">
                      {currentUser.nombre?.charAt(0) || ''}{currentUser.apellido?.charAt(0) || ''}
                    </span>
                    <div>
                        <h2 className="text-2xl font-bold">{userDisplayName(currentUser)}</h2>
                        <p className="text-muted-foreground">{currentUser.email}</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleCloseModal}>X</Button>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="perfil"><UserCircleIcon className="mr-2 h-4 w-4"/> Perfil y Rol</TabsTrigger>
                <TabsTrigger value="planes" disabled><CreditCardIcon className="mr-2 h-4 w-4"/> Planes y Pagos</TabsTrigger>
                <TabsTrigger value="citas"><CalendarIcon className="mr-2 h-4 w-4"/> Citas</TabsTrigger>
              </TabsList>

              <TabsContent value="perfil" className="mt-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 p-4 border rounded-lg">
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
                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="font-semibold text-lg">Gestión de Rol</h3>
                         <select value={editedUser.role || ''} disabled={!isModalInEditMode} onChange={e => setEditedUser({...editedUser, role: e.target.value})} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                            {ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                        </select>
                        <h3 className="font-semibold text-lg mt-6">Zona de Peligro</h3>
                        <div>
                          <Button variant="destructive" onClick={() => {if(window.confirm('¿Estás seguro de que quieres eliminar a este usuario? Esta acción es irreversible y podría afectar la integridad de los datos históricos (citas, pagos, etc).')) handleDeleteUser()}} disabled={isDeleting || !isModalInEditMode}>
                              {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <TrashIcon className="mr-2 h-4 w-4"/>}
                              Eliminar Usuario Permanentemente
                          </Button>
                          {deleteError && (
                            <div className="mt-2 text-sm text-red-600 flex items-center">
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              {deleteError}
                            </div>
                          )}
                        </div>
                    </div>
                 </div>
              </TabsContent>
              <TabsContent value="citas" className="mt-4">
                <div className="border rounded-lg max-h-96 overflow-y-auto">
                    {loadingAppointments ? (
                        <div className="p-6 text-center">Cargando citas...</div>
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
                                                appt.status === 'completada' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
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
            
            <div className="mt-6 pt-4 border-t flex justify-end space-x-3">
              {isModalInEditMode ? (
                  <>
                    <Button variant="outline" onClick={() => {setIsModalInEditMode(false); setEditedUser(currentUser || {});}}>Cancelar</Button>
                    <Button onClick={handleUserUpdate}>Guardar Cambios</Button>
                  </>
              ) : (
                  <>
                    <Button variant="outline" onClick={handleCloseModal}>Cerrar</Button>
                    <Button onClick={() => setIsModalInEditMode(true)}> <PencilIcon className="mr-2 h-4 w-4"/> Editar </Button>
                  </>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

    