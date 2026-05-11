import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Plus, ArrowLeft, Upload, Check, Edit } from "lucide-react";

export default function AddKost({ user }: { user: any }) {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    price: "",
    type: "Campur",
    description: "",
    contact: "",
    facilities: "",
    nearCampus: false,
    images: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [uploadingImage, setUploadingImage] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== "owner") {
      navigate("/");
      return;
    }

    if (id) {
      fetch(`/api/kosts/${id}`)
        .then(res => res.json())
        .then(data => {
          if (data.ownerId !== user.id) {
            toast.error("Anda tidak memiliki akses ke kost ini");
            navigate("/dashboard");
            return;
          }
          setFormData({
            ...data,
            facilities: Array.isArray(data.facilities) ? data.facilities.join(", ") : data.facilities,
            images: data.images || []
          });
        })
        .catch(() => toast.error("Gagal memuat data kost"))
        .finally(() => setFetching(false));
    }
  }, [id, user, navigate]);

  if (!user || user.role !== "owner") return null;
  if (fetching) return <div className="p-20 text-center text-lg">Memuat data...</div>;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const newImages: string[] = [];

    try {
      const authData = JSON.parse(localStorage.getItem('stayspace_auth') || '{}');
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formDataUpload = new FormData();
        formDataUpload.append("image", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${authData.token}`
          },
          body: formDataUpload,
        });

        if (res.ok) {
          const data = await res.json();
          newImages.push(data.url);
        } else {
          const errData = await res.json().catch(() => ({}));
          toast.error(`Gagal mengunggah foto ${file.name}: ${errData.message || "Error server"}`);
        }
      }

      if (newImages.length > 0) {
        setFormData({ ...formData, images: [...formData.images, ...newImages] });
        toast.success(`${newImages.length} Foto berhasil diunggah!`);
      } else {
        toast.error("Gagal mengunggah foto");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem saat unggah foto");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const isEdit = !!id;
      const endpoint = isEdit ? `/api/kosts/${id}` : "/api/kosts";
      const method = isEdit ? "PUT" : "POST";
      
      const payload: any = {
        ...formData,
        price: Number(formData.price),
        images: formData.images.length > 0 ? formData.images : ["https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800"],
        facilities: formData.facilities.split(",").map(f => f.trim()),
        ownerId: user.id
      };
      
      if (!isEdit) {
        payload.rating = 5.0; // only set initial rating on create
      }

      const authData = JSON.parse(localStorage.getItem('stayspace_auth') || '{}');
      const res = await fetch(endpoint, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authData.token}`
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(isEdit ? "Kost berhasil diperbarui!" : "Kost berhasil dipublikasikan!");
        navigate("/dashboard");
      } else {
        toast.error("Gagal menyimpan data");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <Button variant="ghost" className="mb-6" onClick={() => navigate("/dashboard")}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Kembali ke Dashboard
      </Button>

      <Card className="border-none shadow-2xl rounded-3xl overflow-hidden">
        <CardHeader className="bg-gray-900 text-white p-8">
          <CardTitle className="text-2xl font-bold flex items-center gap-3">
            {id ? <Edit className="w-6 h-6 text-indigo-500" /> : <Plus className="w-6 h-6 text-indigo-500" />}
            {id ? "Edit Listing Kost" : "Upload Listing Kost Baru"}
          </CardTitle>
          <p className="text-gray-400 text-sm">
            {id ? "Ubah detail kost Anda pada form di bawah ini." : "Lengkapi formulir di bawah untuk mulai mempromosikan kost Anda."}
          </p>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Nama Kost</label>
                <Input
                  placeholder="Contoh: Kost Exclusive Menteng"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Tipe Kost</label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="Campur">Campur</option>
                  <option value="Putra">Putra</option>
                  <option value="Putri">Putri</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Lokasi / Alamat Singkat</label>
              <Input
                placeholder="Contoh: Jakarta Pusat"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Harga Per Bulan (Rp)</label>
                <Input
                  type="number"
                  placeholder="3000000"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Nomor WhatsApp</label>
                <Input
                  placeholder="08123456789"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Fasilitas (pisahkan dengan koma)</label>
              <Input
                placeholder="AC, WiFi, Kamar Mandi Dalam, Kasur..."
                value={formData.facilities}
                onChange={(e) => setFormData({ ...formData, facilities: e.target.value })}
                required
              />
            </div>

            <div 
              className="flex items-center space-x-3 border-2 p-4 rounded-2xl hover:bg-gray-50 transition-all cursor-pointer group"
              onClick={() => setFormData({ ...formData, nearCampus: !formData.nearCampus })}
            >
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.nearCampus ? 'bg-indigo-600 border-indigo-600 scale-110 shadow-lg shadow-indigo-200' : 'bg-white border-gray-200'}`}>
                {formData.nearCampus && <Check className="w-4 h-4 text-white stroke-[3px]" />}
              </div>
              <div className="flex-1">
                <label className="text-sm font-bold text-gray-900 cursor-pointer flex items-center gap-2">
                  Dekat Kampus
                  {formData.nearCampus && <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 text-[10px] rounded-full uppercase">Aktif</span>}
                </label>
                <p className="text-[11px] text-gray-500 leading-tight mt-0.5">Berikan tanda jika kost Anda berada dalam radius jalan kaki atau dekat dengan fasilitas kampus.</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Deskripsi Kost</label>
              <textarea
                className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Jelaskan kenyamanan dan keunggulan kost Anda..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Foto Kost (Galeri)</label>
              <div className="flex flex-col gap-4">
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className={`w-8 h-8 mb-2 text-gray-400 group-hover:text-indigo-500 transition-colors ${uploadingImage ? 'animate-bounce' : ''}`} />
                  <p className="text-sm font-medium text-gray-700">
                    {uploadingImage ? "Sedang Mengunggah..." : "Klik atau seret beberapa foto ke sini"}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1">PNG, JPG atau WEBP (Maks. 5MB per file)</p>
                </div>
                
                {formData.images.length > 0 && (
                  <div className="flex gap-4 flex-wrap">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="w-32 h-32 rounded-lg overflow-hidden border border-gray-200 shrink-0 bg-gray-50 flex items-center justify-center relative group">
                        <img 
                          src={img} 
                          alt="Preview" 
                          className="w-full h-full object-cover" 
                          onError={(e) => { 
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            target.parentElement?.classList.add('text-xs', 'text-gray-400', 'p-2', 'text-center');
                            if (target.parentElement) target.parentElement.innerHTML = 'Invalid Image Format/URL';
                          }} 
                        />
                        <button 
                          type="button"
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => {
                            const newImages = [...formData.images];
                            newImages.splice(idx, 1);
                            setFormData({ ...formData, images: newImages });
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Button
              className="w-full bg-indigo-600 hover:bg-indigo-700 h-14 rounded-2xl text-lg font-bold shadow-lg shadow-indigo-500/20"
              type="submit"
              disabled={loading}
            >
              {loading ? "Menyimpan..." : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  {id ? "Simpan Perubahan" : "Publikasikan Kost"}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
