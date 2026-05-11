import { useState, useEffect } from "react";
import { Kost } from "@/src/types";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Plus, Edit, Trash, PlusCircle, LayoutDashboard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";

const viewsData = [
  { name: 'Jan', views: 400 },
  { name: 'Feb', views: 300 },
  { name: 'Mar', views: 550 },
  { name: 'Apr', views: 480 },
  { name: 'Mei', views: 700 },
  { name: 'Jun', views: 1234 }
];

const incomeData = [
  { name: 'Jan', income: 4.5 },
  { name: 'Feb', income: 5.2 },
  { name: 'Mar', income: 8.5 },
  { name: 'Apr', income: 7.8 },
  { name: 'Mei', income: 10.2 },
  { name: 'Jun', income: 12.5 }
];

const typeData = [
  { name: 'Putra', value: 40 },
  { name: 'Putri', value: 45 },
  { name: 'Campur', value: 15 }
];
const COLORS = ['#6366f1', '#ec4899', '#f59e0b'];

export default function Dashboard({ user }: { user: any }) {
  const [myKosts, setMyKosts] = useState<Kost[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== "owner") {
      navigate("/");
      return;
    }
    fetchMyKosts();
  }, [user]);

  const fetchMyKosts = async () => {
    try {
      const res = await fetch("/api/kosts");
      const data = await res.json();
      setMyKosts(data.filter((k: Kost) => k.ownerId === user.id));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const deleteKost = async (id: string | null) => {
    if (!id) return;
    try {
      const authData = JSON.parse(localStorage.getItem('stayspace_auth') || '{}');
      const res = await fetch(`/api/kosts/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${authData.token}`
        }
      });
      if (res.ok) {
        setMyKosts(myKosts.filter(k => k.id !== id));
        toast.success("Kost berhasil dihapus");
      } else {
        toast.error("Gagal menghapus kost");
      }
    } catch (error) {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) return <div className="p-20 text-center text-lg">Memuat dashboard...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-3 rounded-2xl">
            <LayoutDashboard className="w-8 h-8 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Pemilik Dashboard</h1>
            <p className="text-muted-foreground">Kelola listing kost Anda di sini</p>
          </div>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700 h-12 rounded-xl" onClick={() => navigate("/add-kost")}>
          <Plus className="w-5 h-5 mr-2" />
          Upload Kost Baru
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="border-none shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Sebaran Tipe Kost</CardTitle>
            <p className="text-3xl font-bold">{myKosts.length} <span className="text-sm font-normal text-gray-500">Total Listing</span></p>
          </CardHeader>
          <CardContent className="p-0 h-[150px] relative mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeData} innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Tren Dilihat</CardTitle>
            <p className="text-3xl font-bold">1,234 <span className="text-sm font-normal text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full ml-2">+12%</span></p>
          </CardHeader>
          <CardContent className="p-0 h-[130px] mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={viewsData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="views" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorViews)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="border-none shadow-lg overflow-hidden flex flex-col justify-between">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase">Potensi Pendapatan</CardTitle>
            <p className="text-3xl font-bold text-emerald-600">Rp 12,5 jt</p>
          </CardHeader>
          <CardContent className="p-0 h-[130px] mt-auto px-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeData}>
                <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} cursor={{fill: '#f1f5f9'}} />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Kost</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Lokasi</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Harga</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Tipe</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {myKosts.map((kost) => (
              <tr key={kost.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={kost.images[0]} className="w-12 h-12 rounded-lg object-cover" />
                    <span className="font-bold text-gray-900">{kost.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{kost.location}</td>
                <td className="px-6 py-4 text-sm font-semibold text-indigo-600">Rp {kost.price.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="text-[10px] font-bold px-2 py-1 bg-gray-100 rounded-full uppercase">{kost.type}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/edit-kost/${kost.id}`)}>
                      <Edit className="w-4 h-4 text-gray-400" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(kost.id)}>
                      <Trash className="w-4 h-4 text-red-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {myKosts.length === 0 && (
          <div className="py-20 text-center">
            <PlusCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Anda belum memiliki listing kost.</p>
            <Button variant="link" className="text-indigo-600" onClick={() => navigate("/add-kost")}>
              Mulai upload sekarang
            </Button>
          </div>
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Kost?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Apakah Anda yakin ingin menghapus listing kost ini? Kost yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setDeleteId(null)}>Batal</Button>
              <Button variant="destructive" onClick={() => deleteKost(deleteId)}>Hapus Kost</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
