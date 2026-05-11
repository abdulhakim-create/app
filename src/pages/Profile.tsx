import React, { useState } from "react";
import { User } from "@/src/types";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserIcon, Mail, Shield, Save } from "lucide-react";
import { supabase } from "@/src/lib/supabase";

export default function Profile({ user, onUpdateUser }: { user: User | null; onUpdateUser: (user: User) => void }) {
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl pt-24 text-center">
        <h2 className="text-2xl font-bold">Harap login untuk melihat profil</h2>
      </div>
    );
  }

  const [name, setName] = useState(user.name);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Nama tidak boleh kosong");
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: name }
      });

      if (error) {
        toast.error(error.message || "Gagal memperbarui profil");
      } else {
        onUpdateUser({
          ...user,
          name: data.user.user_metadata.full_name
        });
        toast.success("Profil berhasil diperbarui");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl pt-24 min-h-[80vh]">
      <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl p-8 border border-white/50 relative overflow-hidden">
        {/* Background glow decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

        <div className="flex flex-col md:flex-row gap-12 items-start relative z-10">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                <AvatarFallback className="text-4xl bg-indigo-100 text-indigo-700">{user.name[0]}</AvatarFallback>
              </Avatar>
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {user.name}
              </h2>
              <p className="text-gray-500 text-sm font-medium">{user.role === 'owner' ? 'Pemilik Kost' : 'Pencari Kost'}</p>
            </div>
          </div>

          <div className="flex-1 w-full space-y-6">
            <div>
              <h3 className="text-xl font-bold mb-6 text-gray-900 border-b pb-2">Informasi Pribadi</h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-indigo-500" />
                    Nama Lengkap
                  </label>
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    className="bg-white/50 border-gray-200 focus-visible:ring-indigo-500 font-medium text-gray-900"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-500" />
                    Email
                  </label>
                  <Input 
                    value={user.email} 
                    disabled 
                    className="bg-gray-50/50 border-gray-200 text-gray-500 font-medium"
                  />
                  <p className="text-xs text-gray-400">Email tidak dapat diubah</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-indigo-500" />
                    Peran Akun
                  </label>
                  <div className="bg-gray-50/50 border border-gray-200 rounded-lg py-2 px-3 flex items-center">
                    <span className="font-bold text-gray-700 capitalize">{user.role}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t flex justify-end">
              <Button 
                onClick={handleSave} 
                disabled={isSaving || name === user.name}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-bold px-8"
              >
                {isSaving ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Simpan Perubahan
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
