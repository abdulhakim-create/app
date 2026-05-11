import { useState, useEffect } from "react";
import { Kost } from "@/src/types";
import KostCard from "@/src/components/KostCard";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

export default function Favorites({ user }: { user: any }) {
  const [kosts, setKosts] = useState<Kost[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchFavorites();
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const res = await fetch(`/api/favorites/${user.id}`);
      const data = await res.json();
      setKosts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (kostId: string) => {
    try {
      const authData = JSON.parse(localStorage.getItem('stayspace_auth') || '{}');
      await fetch(`/api/favorites/${kostId}`, {
        method: "DELETE",
        headers: { 
          "Authorization": `Bearer ${authData.token}`
        }
      });
      setKosts(kosts.filter((k) => k.id !== kostId));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="p-20 text-center">Memuat favorit Anda...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-red-100 p-3 rounded-2xl">
          <Heart className="w-8 h-8 text-red-500 fill-current" />
        </div>
        <h1 className="text-3xl font-bold">Kost Favorit Saya</h1>
      </div>

      {kosts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {kosts.map((kost) => (
            <KostCard
              key={kost.id}
              kost={kost}
              isFavorite={true}
              onToggleFavorite={() => removeFavorite(kost.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-xl text-gray-500 font-medium">Belum ada kost pilihan Anda</p>
          <Button className="mt-6 bg-indigo-600 hover:bg-indigo-700" onClick={() => navigate("/")}>
            Cari Kost Sekarang
          </Button>
        </div>
      )}
    </div>
  );
}
