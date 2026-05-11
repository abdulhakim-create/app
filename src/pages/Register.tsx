import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { UserPlus, ArrowLeft } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/src/lib/supabase";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: role,
          }
        }
      });

      if (error) {
        toast.error(error.message || "Pendaftaran gagal");
      } else {
        toast.success("Akun berhasil dibuat! Silakan cek email Anda (jika konfirmasi email aktif) atau silakan masuk.");
        navigate("/login");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Link to="/" className="absolute top-8 left-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Beranda
      </Link>
      
      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">Gabung STAYSPACE</CardTitle>
          <CardDescription>
            Pilih tipe akun Anda dan daftarkan diri sekarang
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="user" className="mb-6" onValueChange={setRole}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="user">Pencari Kost</TabsTrigger>
              <TabsTrigger value="owner">Pemilik Kost</TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nama Lengkap</label>
              <Input
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input
                type="password"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <Button
              className="w-full bg-indigo-600 hover:bg-indigo-700 h-11"
              type="submit"
              disabled={loading}
            >
              {loading ? "Mendaftarkan..." : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Daftar Sekarang
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <p className="text-center text-sm text-gray-600">
            Sudah punya akun?{" "}
            <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
              Masuk Sini
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
