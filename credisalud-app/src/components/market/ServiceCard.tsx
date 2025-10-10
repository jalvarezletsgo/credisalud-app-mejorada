'use client'

import { Card, CardContent } from "@/components/ui/card"

interface ServiceCardProps {
  title: string;
  price: string;
  description: string;
  imageUrl?: string; // Es opcional, para manejar casos como 'Cardiología'
}

export const ServiceCard = ({ title, price, description, imageUrl }: ServiceCardProps) => {
  return (
    <Card className="w-full overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer group">
      <CardContent className="p-0">
        <div className="w-full h-40 bg-gray-200 flex items-center justify-center text-gray-500 overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={`Imagen de ${title}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <span>{`Imagen de ${title}`}</span>
          )}
        </div>
        <div className="p-4 bg-white">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <p className="text-blue-600 font-semibold mt-1">{price}</p>
          <p className="text-gray-600 text-sm mt-2 h-12">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
