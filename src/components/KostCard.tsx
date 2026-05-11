import React from "react";
import { Kost } from "@/src/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Star, MapPin, Heart } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface KostCardProps {
  kost: Kost;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  key?: string | number;
}

export default function KostCard({ kost, isFavorite, onToggleFavorite }: KostCardProps) {
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div
      className="kost-card-glass flex flex-col group"
      onClick={() => navigate(`/kost/${kost.id}`)}
    >
      <div className="img-container-glass bg-gray-100 relative">
        <img
          src={kost.images[0]}
          alt={kost.name}
          className="img-zoom w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider">
            {kost.type}
          </Badge>
        </div>
        <button
          type="button"
          aria-label={isFavorite ? "Remove from favorite" : "Add to favorite"}
          className={`absolute top-3 right-3 z-50 p-2 rounded-full cursor-pointer pointer-events-auto backdrop-blur-sm transition-colors ${isFavorite ? "text-red-500 bg-white/30 hover:bg-white/40 shadow-sm" : "text-white/70 hover:text-white bg-black/20 hover:bg-black/30"}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite?.();
          }}
        >
          <Heart className={`w-5 h-5 pointer-events-none ${isFavorite ? "fill-current" : "stroke-white drop-shadow-md"}`} />
        </button>
      </div>
      
      <div className="mt-3 flex justify-between items-start">
        <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{kost.name}</h3>
        <div className="flex items-center gap-1 shrink-0">
          <Star className="w-3 h-3 fill-indigo-600 text-indigo-600" />
          <span className="text-sm font-medium">{kost.rating}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-1 mt-1 text-gray-500 text-sm">
        <MapPin className="w-3.5 h-3.5" />
        <span className="truncate">{kost.location}</span>
      </div>
      
      <p className="mt-1 text-sm">
        <span className="font-bold text-gray-900">{formatPrice(kost.price)}</span>
        <span className="text-gray-500"> / bln</span>
      </p>
    </div>
  );
}
