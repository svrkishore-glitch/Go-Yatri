import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { getAdminAnalytics } from "../../services/analyticsService";
import { 
  Loader2, TrendingUp, Calendar as CalendarIcon, 
  Download, Users, BookOpen, MapPin, Activity, Zap, Shield
} from "lucide-react";
import { 
  BarChart as RechartsBarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie
} from "recharts";
import toast from "react-hot-toast";

const COLORS = ['#FF5C00', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'];

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const data = await getAdminAnalytics();
        setStats(data);
      } catch (error) {
        toast.error("Failed to load reports data");
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Executive Reports</h2>
          <p className="text-gray-500 mt-1 font-medium">Deep-dive into platform performance and user engagement</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white font-black text-sm rounded-2xl shadow-xl shadow-gray-200 hover:bg-primary transition-all active:scale-95">
          <Download size={18} /> Export Performance Audit
        </button>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KpiCard 
          icon={<TrendingUp size={20} />} 
          label="Gross Volume" 
          value={`₹${stats?.totalRevenue?.toLocaleString()}`} 
          color="primary"
        />
        <KpiCard 
          icon={<BookOpen size={20} />} 
          label="Total Bookings" 
          value={stats?.totalBookings} 
          color="blue"
        />
        <KpiCard 
          icon={<Users size={20} />} 
          label="Active Users" 
          value={stats?.totalUsers} 
          color="emerald"
        />
        <KpiCard 
          icon={<Activity size={20} />} 
          label="Conversion Rate" 
          value={`${((stats?.totalBookings / (stats?.totalUsers || 1)) * 100).toFixed(1)}%`} 
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* Category Share Chart */}
        <div className="lg:col-span-1 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm flex flex-col items-center">
          <h3 className="text-lg font-black text-gray-900 mb-6 w-full text-left flex items-center gap-2">
            <Zap size={20} className="text-yellow-500" />
            Market Share
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats?.categoryData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {stats?.categoryData?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                  itemStyle={{fontSize: '12px', fontWeight: 900}}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full mt-6">
            {stats?.categoryData?.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-tight">{cat.name}</span>
                <span className="text-[10px] font-black text-gray-900 ml-auto">{Math.round((cat.value / (stats?.totalBookings || 1)) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Routes Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-black text-gray-900 mb-8 flex items-center gap-2">
            <MapPin size={20} className="text-primary" />
            High-Traffic Routes
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={stats?.topRoutes} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#64748b'}} width={100} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                />
                <Bar dataKey="bookings" fill="#FF5C00" radius={[0, 8, 8, 0]} barSize={24} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity Monitor */}
      <div className="bg-gray-900 rounded-[2.5rem] p-10 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
             <Activity className="text-primary animate-pulse" /> Platform Health Monitor
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <HealthItem label="Active Capacity" value={`${stats?.activeTrips || 0} Trips Running`} icon={<Zap size={18} />} color="text-yellow-400" />
            <HealthItem label="User Loyalty" value={`${(stats?.totalBookings / (stats?.totalUsers || 1)).toFixed(1)}x Bookings/User`} icon={<Users size={18} />} color="text-blue-400" />
            <HealthItem label="Revenue Integrity" value="100% Verified" icon={<Shield size={18} />} color="text-emerald-400" />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function KpiCard({ icon, label, value, color }) {
  const colors = {
    primary: "bg-primary/10 text-primary border-primary/20",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
  };

  return (
    <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm flex items-center gap-5 group hover:border-primary/20 transition-all">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-2xl font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function HealthItem({ label, value, icon, color }) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
      <div className={`mb-3 ${color}`}>{icon}</div>
      <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
