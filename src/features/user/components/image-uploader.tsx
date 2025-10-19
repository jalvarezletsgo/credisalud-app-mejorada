'use client';

import React, { useState, useRef, ChangeEvent } from 'react';
import Image from 'next/image';
import { User, Camera, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  currentImage?: string | null;
  onImageSelect: (file: File | null) => void;
  disabled?: boolean;
}

export function ImageUploader({ currentImage, onImageSelect, disabled = false }: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        onImageSelect(file);
        setIsLoading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const imageToShow = preview || currentImage;

  return (
    <div
      className={cn(
        "relative group w-40 h-40 rounded-full flex items-center justify-center bg-secondary overflow-hidden border-4 border-secondary",
        !disabled && "cursor-pointer hover:border-primary/50 transition-all"
      )}
      onClick={handleImageClick}
    >
      {imageToShow ? (
        <Image
          src={imageToShow}
          alt="Foto de perfil"
          fill
          sizes="160px"
          className="object-cover"
          // Añadimos un key para forzar el re-renderizado si la URL de la imagen cambia
          key={imageToShow}
        />
      ) : (
        <User className="w-20 h-20 text-muted-foreground" />
      )}

      {!disabled && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
          {isLoading ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : (
            <>
              <Camera className="w-8 h-8" />
              <span className="text-xs mt-1 font-semibold">Cambiar foto</span>
            </>
          )}
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileChange}
        accept="image/png, image/jpeg, image/webp"
        disabled={disabled}
      />
    </div>
  );
}
