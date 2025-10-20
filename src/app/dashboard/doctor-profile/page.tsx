'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Pencil, Save, Loader2 } from 'lucide-react';
import type { UserProfile } from '@/types';
import { ImageUploader } from '@/features/user/components/image-uploader';
import { uploadProfilePicture, updateUserProfileImage } from '@/features/user/services/userService';
import Image from 'next/image';

export default function DoctorProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        nombre: userProfile.nombre || '',
        apellido: userProfile.apellido || '',
        telefono: userProfile.telefono || '',
      });
    }
  }, [userProfile]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (file: File | null) => {
    setImageFile(file);
    if (!isEditing) setIsEditing(true); // Activa el modo edición si se selecciona una imagen
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    
    let wasImageUpdated = false;

    try {
      // 1. Si hay una nueva imagen, subirla primero
      if (imageFile) {
        setIsUploading(true);
        const imageUrl = await uploadProfilePicture(user.uid, imageFile);
        await updateUserProfileImage(user.uid, imageUrl);
        wasImageUpdated = true;
        setImageFile(null); // Limpiar el archivo después de subir
        setIsUploading(false);
      }

      // 2. Guardar los otros datos del formulario si hay cambios
      if (JSON.stringify(formData) !== JSON.stringify({ nombre: userProfile?.nombre || '', apellido: userProfile?.apellido || '', telefono: userProfile?.telefono || ''})) {
        const profileRef = doc(db, 'profiles', user.uid);
        await updateDoc(profileRef, formData);
      }
      
      toast({ title: "Perfil Actualizado", description: "Tu información ha sido guardada exitosamente." });
      setIsEditing(false);

    } catch (error) {
      console.error("Error updating profile:", error);
      toast({ variant: 'destructive', title: "Error", description: "No se pudo guardar la información." });
    } finally {
        setIsSaving(false);
        setIsUploading(false);
    }
  };

  if (authLoading || !userProfile || !user) {
    return <p>Cargando perfil...</p>;
  }

  const isLoading = isSaving || isUploading;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mi Perfil de Doctor</h1>
        {!isEditing ? (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" /> Editar Perfil
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => { setIsEditing(false); setImageFile(null); }} disabled={isLoading}>Cancelar</Button>
            <Button onClick={handleSave} disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isUploading ? 'Subiendo imagen...' : (isSaving ? 'Guardando...' : 'Guardar Cambios')}
            </Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información Pública</CardTitle>
          <CardDescription>Esta información será visible para los pacientes.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
          {/* Columna de Imagen */}
          <div className="md:col-span-1 flex flex-col items-center">
            <Label className="mb-2 text-center">Foto de Perfil</Label>
            <ImageUploader 
                currentImage={userProfile.imageUrl} 
                onImageSelect={handleImageSelect}
                disabled={!isEditing}
            />
            {isEditing && <p className="text-xs text-muted-foreground mt-2 text-center">Haz clic en la imagen para cambiarla.</p>}
          </div>

          {/* Columna de Datos */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <FormField label="Nombre" id="nombre" value={formData.nombre} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <FormField label="Apellido" id="apellido" value={formData.apellido} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <FormField label="Teléfono" id="telefono" value={formData.telefono} isEditing={isEditing} onChange={handleInputChange} disabled={isLoading} />
            <div className="space-y-2">
              <Label>Correo Electrónico (no editable)</Label>
              <p className="text-sm font-medium text-muted-foreground bg-secondary px-3 py-2 rounded-md h-10 flex items-center">{userProfile.email}</p>
            </div>
            <div className="space-y-2 sm:col-span-2">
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
function FormField({ label, id, value, isEditing, onChange, disabled }: { label: string, id: string, value?: string, isEditing: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, disabled?: boolean }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {isEditing ? (
        <Input id={id} name={id} value={value || ''} onChange={onChange} disabled={disabled} />
      ) : (
        <p className="font-medium text-muted-foreground bg-secondary px-3 py-2 rounded-md h-10 flex items-center">{value || 'No especificado'}</p>
      )}
    </div>
  );
}
