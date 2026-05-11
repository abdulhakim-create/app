import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Kost } from "@/src/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Heart, Share2, Phone, CheckCircle2, ChevronLeft, ChevronRight, MessageCircle, Wifi, Wind, Bath, BedDouble, Square, BookOpen, Utensils, Car, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const getFacilityIcon = (facility: string) => {
  const f = facility.toLowerCase();
  if (f.includes('wifi')) return <Wifi className="w-5 h-5 text-indigo-500" />;
  if (f.includes('ac')) return <Wind className="w-5 h-5 text-blue-500" />;
  if (f.includes('mandi')) return <Bath className="w-5 h-5 text-cyan-500" />;
  if (f.includes('kasur') || f.includes('bed')) return <BedDouble className="w-5 h-5 text-purple-500" />;
  if (f.includes('lemari')) return <Square className="w-5 h-5 text-amber-500" />;
  if (f.includes('meja')) return <BookOpen className="w-5 h-5 text-emerald-500" />;
  if (f.includes('dapur')) return <Utensils className="w-5 h-5 text-orange-500" />;
  if (f.includes('parkir')) return <Car className="w-5 h-5 text-slate-500" />;
  if (f.includes('keamanan') || f.includes('security')) return <Shield className="w-5 h-5 text-red-500" />;
  return <CheckCircle2 className="w-5 h-5 text-green-500" />;
};

export default function KostDetail({ user }: { user: any }) {
  const { id } = useParams();
  const [kost, setKost] = useState<Kost | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [isFav, setIsFav] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchKost();
    if (user) checkFavorite();
  }, [id, user]);

  const fetchKost = async () => {
    try {
      const res = await fetch(`/api/kosts/${id}`);
      if (res.ok) {
        const data = await res.json();
        setKost(data);
      } else {
        toast.error("Kost tidak ditemukan");
        navigate("/");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    try {
      const res = await fetch(`/api/favorites/${user.id}`);
      const data = await res.json();
      setIsFav(data.some((k: Kost) => k.id === id));
    } catch (error) {
      console.error(error);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast.info("Silakan login untuk menyimpan favorit");
      return;
    }

    try {
      const authData = JSON.parse(localStorage.getItem('stayspace_auth') || '{}');
      if (isFav) {
        await fetch(`/api/favorites/${id}`, {
          method: "DELETE",
          headers: { 
            "Authorization": `Bearer ${authData.token}`
          }
        });
        setIsFav(false);
        toast.success("Dihapus dari favorit");
      } else {
        await fetch("/api/favorites", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${authData.token}`
          },
          body: JSON.stringify({ userId: user.id, kostId: id }),
        });
        setIsFav(true);
        toast.success("Disimpan ke favorit");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="p-20 text-center">Memuat detail kost...</div>;
  if (!kost) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <Button variant="ghost" className="mb-6" onClick={() => navigate(-1)}>
        <ChevronLeft className="w-4 h-4 mr-2" />
        Kembali
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          {/* Image Gallery */}
          <div className="relative aspect-video rounded-3xl overflow-hidden mb-4 group shadow-xl">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeImage}
                src={kost.images[activeImage]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            
            {kost.images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/40 backdrop-blur-sm hover:bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setActiveImage((prev) => (prev > 0 ? prev - 1 : kost.images.length - 1))}
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/40 backdrop-blur-sm hover:bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setActiveImage((prev) => (prev < kost.images.length - 1 ? prev + 1 : 0))}
                >
                  <ChevronRight className="w-6 h-6" />
                </Button>
              </>
            )}
          </div>
          
          <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
            {kost.images.map((img, i) => (
              <button
                key={i}
                className={`flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage ? "border-indigo-600 scale-105" : "border-transparent opacity-70 hover:opacity-100"}`}
                onClick={() => setActiveImage(i)}
              >
                <img src={img} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-indigo-100 text-indigo-600 hover:bg-indigo-100 border-none px-3 font-bold text-[10px] uppercase tracking-wider">{kost.type}</Badge>
                  <div className="flex items-center gap-1 text-indigo-600">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-bold">{kost.rating}</span>
                  </div>
                </div>
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">{kost.name}</h1>
                <div className="flex items-center gap-2 text-gray-500 mt-2">
                  <MapPin className="w-4 h-4" />
                  <span>{kost.location}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-full" onClick={() => toast.success("Link berhasil disalin!")}>
                  <Share2 className="w-5 h-5" />
                </Button>
                <Button variant="outline" size="icon" className={`rounded-full ${isFav ? "text-red-500 border-red-200 bg-red-50" : ""}`} onClick={toggleFavorite}>
                  <Heart className={`w-5 h-5 pointer-events-none ${isFav ? "fill-current" : ""}`} />
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-2xl font-bold mb-4">Informasi Kost</h2>
              <p className="text-gray-600 leading-relaxed text-lg">
                {kost.description}
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold mb-4">Fasilitas Utama</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {kost.facilities.map((f) => (
                  <div key={f} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:border-indigo-100 hover:bg-indigo-50/30 transition-colors">
                    <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-white">{getFacilityIcon(f)}</div>
                    <span className="text-gray-700 font-medium text-sm">{f}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">
              <h2 className="text-2xl font-bold mb-4">Aturan Kost</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Dilarang membawa tamu lawan jenis ke dalam kamar</li>
                <li>Hanya untuk satu orang per kamar (tambahan biaya jika berdua)</li>
                <li>Waktu berkunjung maksimal pukul 22:00 WIB</li>
                <li>Menjaga kebersihan dan ketenangan area kost</li>
              </ul>
            </div>
            
            <div className="h-[400px] w-full bg-gray-100 rounded-3xl overflow-hidden border border-gray-200 relative mt-8">
              <iframe
                title="Google Maps Location"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(kost.name + " " + kost.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              ></iframe>
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-lg border border-white/20 flex items-center gap-2 pointer-events-auto max-w-[70%]">
                   <MapPin className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                   <p className="font-bold text-gray-900 truncate text-sm">Lokasi: {kost.location}</p>
                </div>
                <Button 
                  className="pointer-events-auto bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20 rounded-xl" 
                  onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kost.name + ' ' + kost.location)}`)}
                >
                  Buka App Maps
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Contact Card */}
        <div className="lg:block">
          <div className="sticky top-24 space-y-4">
            <Card className="shadow-2xl border-none overflow-hidden rounded-3xl">
              <CardHeader className="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6">
                <CardTitle className="text-sm font-medium uppercase tracking-widest opacity-80 mb-2">Harga Sewa</CardTitle>
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-black">
                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(kost.price)}
                  </span>
                  <span className="text-sm opacity-80 mb-1">/ bulan</span>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex flex-col gap-3">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700 h-14 rounded-2xl text-lg font-bold shadow-lg shadow-indigo-500/20" onClick={() => window.open(`https://wa.me/${kost.contact.replace(/^0/, '62')}`)}>
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Chat di WhatsApp
                  </Button>
                  <Button variant="outline" className="w-full h-14 rounded-2xl text-lg font-bold border-2" onClick={() => window.location.href = `tel:${kost.contact}`}>
                    <Phone className="w-5 h-5 mr-2" />
                    Telepon Sekarang
                  </Button>
                </div>
                <p className="text-[10px] text-center text-muted-foreground uppercase tracking-wider font-semibold">
                  Hubungi pemilik untuk janji temu atau cek ketersediaan
                </p>
              </CardContent>
              <div className="bg-green-50 p-4 border-t border-green-100 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="text-xs font-bold text-green-700">Tersedia untuk disewa</span>
              </div>
            </Card>
            
            <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 flex gap-4">
              <div className="bg-indigo-600 w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-bold text-indigo-900">Jaminan Keamanan</h4>
                <p className="text-xs text-indigo-700 leading-tight">Data kost ini telah melalui proses verifikasi oleh tim StaySpace.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
