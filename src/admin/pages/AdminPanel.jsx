import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { useAuthStore } from "../../store/authStore";
import { getAdminAnalytics } from "../../services/analyticsService";
import { Loader2, Users, Receipt, Bus, IndianRupee, Shield } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

const COLORS = ['#FF5C00', '#0ea5e9', '#10b981', '#f59e0b'];

export default function AdminPanel() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const data = await getAdminAnalytics();
      setStats(data);
    } catch (error) {
      console.error("Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64"><Loader2 size={32} className="text-primary animate-spin" /></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <h2 className="text-2xl font-black text-gray-900">System Analytics</h2>
        <p className="text-gray-500 mt-1">Platform-wide overview and revenue metrics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3"><Users size={20} /></div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Total Users</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.totalUsers || 0}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3"><Shield size={20} /></div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Operators</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.totalOperators || 0}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-3"><Receipt size={20} /></div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Bookings</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.totalBookings || 0}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center mb-3"><Bus size={20} /></div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Active Trips</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.activeTrips || 0}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3"><IndianRupee size={20} /></div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Total Profit</h3>
          <p className="text-3xl font-black text-emerald-600">₹{stats?.totalProfit?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-gradient-to-br from-primary to-primary-dark rounded-2xl shadow-sm border border-primary-light p-5 flex flex-col text-white xl:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-white/20 text-white flex items-center justify-center mb-3"><IndianRupee size={20} /></div>
          <h3 className="font-bold text-white/80 uppercase tracking-widest text-[10px] mb-1">Gross Revenue</h3>
          <p className="text-3xl font-black text-white">₹{stats?.totalRevenue?.toLocaleString() || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Bookings Over Time */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-6">Bookings Over Time</h3>
          <div className="h-64">
            {stats?.bookingsOverTime?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.bookingsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Line type="monotone" dataKey="value" stroke="#FF5C00" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
            )}
          </div>
        </div>

        {/* Revenue Over Time */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-6">Revenue Over Time (₹)</h3>
          <div className="h-64">
            {stats?.revenueOverTime?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.revenueOverTime}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" tick={{fontSize: 10}} tickLine={false} axisLine={false} />
                  <YAxis tick={{fontSize: 10}} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                  <RechartsTooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Usage */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-1">
          <h3 className="font-bold text-gray-900 mb-6">Category Usage</h3>
          <div className="h-64">
            {stats?.categoryData?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">No data available</div>
            )}
          </div>
          <div className="flex justify-center gap-4 mt-4">
            {stats?.categoryData?.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs text-gray-600 font-medium">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Routes */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden lg:col-span-2">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Top Performing Routes</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">Route Name</th>
                  <th className="px-6 py-4 text-right">Total Bookings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats?.topRoutes?.length > 0 ? (
                  stats.topRoutes.map((r, i) => (
                    <tr key={i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{r.name}</td>
                      <td className="px-6 py-4 text-right font-black text-primary">{r.bookings}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="2" className="px-6 py-8 text-center text-gray-500">No route data available.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
