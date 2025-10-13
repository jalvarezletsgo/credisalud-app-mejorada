'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { User as UserIcon, Pencil, Save, Loader2 } from 'lucide-react';
import type { UserProfile } from '@/types';

export default function SellerProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});

  useEffect(() => {
    if (userProfile) {
      setFormData({
        nombre: userProfile.nombre || '',
        apellido: userProfile.apellido || '',
        telefono: userProfile.telefono || '',
        address: userProfile.address || '',
        city: userProfile.city || '',
        country: userProfile.country || '',
        maritalStatus: userProfile.maritalStatus || 'soltero',
        numberOfChildren: userProfile.numberOfChildren || 0,
      });
    }
  }, [userProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const profileRef = doc(db, 'profiles', user.uid);
      await updateDoc(profileRef, {
        ...formData,
        numberOfChildren: Number(formData.numberOfChildren) || 0,
      });
      // El perfil se actualizará automáticamente gracias al listener en AuthContext
      toast({ title: "Perfil Actualizado", description: "Tu información ha sido guardada exitosamente." });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo guardar la información." });
    }
    setIsSaving(false);
  };

  if (authLoading) {
    return <p>Cargando perfil...</p>;
  }

  if (!user || !userProfile) {
    return <p>No se pudo cargar la información del usuario.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mi Perfil de Vendedor</h1>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Editar Perfil
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Guardar Cambios
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader className="text-center">
            <UserIcon className="mx-auto h-16 w-16 mb-4 p-3 rounded-full bg-primary/10 text-primary" />
            <CardTitle>{userProfile.nombre} {userProfile.apellido}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
          {/* Columna Izquierda */}
          <div className="space-y-4">
            <FormField label="Nombre" id="nombre" value={formData.nombre} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Apellido" id="apellido" value={formData.apellido} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Teléfono" id="telefono" value={formData.telefono} isEditing={isEditing} onChange={handleInputChange} />
             <div className="space-y-2">
                <Label htmlFor="maritalStatus">Estado Civil</Label>
                {isEditing ? (
                    <Select name="maritalStatus" value={formData.maritalStatus} onValueChange={(value) => handleSelectChange('maritalStatus', value)}>
                        <SelectTrigger><SelectValue placeholder="Selecciona una opción" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="soltero">Soltero/a</SelectItem>
                            <SelectItem value="casado">Casado/a</SelectItem>
                            <SelectItem value="divorciado">Divorciado/a</SelectItem>
                            <SelectItem value="viudo">Viudo/a</SelectItem>
                        </SelectContent>
                    </Select>
                ) : (
                    <p className="text-lg font-semibold capitalize">{formData.maritalStatus || 'No especificado'}</p>
                )}
            </div>
             <div className="space-y-2">
                <Label htmlFor="numberOfChildren">Número de Hijos</Label>
                {isEditing ? (
                    <Input type="number" id="numberOfChildren" name="numberOfChildren" value={formData.numberOfChildren} onChange={handleInputChange} min="0" />
                ) : (
                    <p className="text-lg font-semibold">{formData.numberOfChildren}</p>
                )}
            </div>
          </div>

          {/* Columna Derecha */}
          <div className="space-y-4">
            <FormField label="Dirección" id="address" value={formData.address} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="Ciudad" id="city" value={formData.city} isEditing={isEditing} onChange={handleInputChange} />
            <FormField label="País" id="country" value={formData.country} isEditing={isEditing} onChange={handleInputChange} />
             <div className="space-y-2 border-t pt-4 mt-4">
                <Label>Rol de Usuario</Label>
                <p className="text-lg font-semibold capitalize">{userProfile.role}</p>
            </div>
            <div className="space-y-2">
                <Label>ID de Usuario</Label>
                <p className="font-mono text-xs text-muted-foreground">{user.uid}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Componente auxiliar para no repetir código
function FormField({ label, id, value, isEditing, onChange }: { label: string, id: string, value?: string, isEditing: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {isEditing ? (
        <Input id={id} name={id} value={value || ''} onChange={onChange} />
      ) : (
        <p className="text-lg font-semibold">{value || 'No especificado'}</p>
      )}
    </div>
  );
}
