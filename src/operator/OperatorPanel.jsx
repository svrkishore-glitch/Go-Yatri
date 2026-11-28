import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import OperatorLayout from "../layouts/OperatorLayout";
import { getOperatorAnalytics } from "../services/analyticsService";
import { getOperatorBuses, getOperatorRoutes } from "../services/operatorService";
import { Bus, Map, BookMarked, IndianRupee, Loader2, ArrowRight, Calendar, CheckSquare, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export default function OperatorPanel() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [fleetStats, setFleetStats] = useState({ buses: 0, routes: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadStats();
    }
  }, [user]);

  async function loadStats() {
    try {
      const [analyticsData, buses, routes] = await Promise.all([
        getOperatorAnalytics(user.uid),
        getOperatorBuses(user.uid),
        getOperatorRoutes(user.uid),
      ]);
      setStats(analyticsData);
      setFleetStats({
        buses: buses.length,
        routes: routes.length,
      });
    } catch (error) {
      console.error("Failed to load operator stats", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <OperatorLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </OperatorLayout>
    );
  }

  return (
    <OperatorLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Operator Dashboard</h2>
          <p className="mt-1 text-gray-500">Fleet overview, performance, and revenue</p>
        </div>
        {stats?.commissionRate !== undefined && (
          <div className="bg-white border border-gray-100 shadow-sm px-4 py-2 rounded-xl flex flex-col items-end">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform Fee</span>
            <span className="text-lg font-black text-primary">{stats.commissionRate}%</span>
          </div>
        )}
      </div>

      {/* Fleet Inventory Quick Stats */}
      <div className="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2">
        <Link to="/operator/buses" className="flex items-center gap-4 p-5 transition-all bg-white border border-gray-100 shadow-sm rounded-2xl hover:border-primary/30 group">
          <div className="flex items-center justify-center w-12 h-12 text-blue-600 transition-transform rounded-xl bg-blue-50 shrink-0 group-hover:scale-110">
            <Bus size={22} />
          </div>
          <div>
            <p className="text-3xl font-black text-gray-900">{fleetStats.buses}</p>
            <p className="text-xs font-bold tracking-wider text-gray-500 uppercase">Buses in Fleet</p>
          </div>
        </Link>

        <Link to="/operator/routes" className="flex items-center gap-4 p-5 transition-all bg-white border border-gray-100 shadow-sm rounded-2xl hover:border-primary/30 group">
          <div className="flex items-center justify-center w-12 h-12 text-purple-600 transition-transform rounded-xl bg-purple-50 shrink-0 group-hover:scale-110">
            <Map size={22} />
          </div>
          <div>
            <p className="text-3xl font-black text-gray-900">{fleetStats.routes}</p>
            <p className="text-xs font-bold tracking-wider text-gray-500 uppercase">Active Routes</p>
          </div>
        </Link>
      </div>

      {/* Revenue & Bookings KPIs */}
      <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex items-center justify-center w-10 h-10 mb-3 text-indigo-600 rounded-xl bg-indigo-50">
            <CheckSquare size={20} />
          </div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Total Trips</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.totalTrips || 0}</p>
        </div>

        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex items-center justify-center w-10 h-10 mb-3 rounded-xl bg-emerald-50 text-emerald-600">
            <BookMarked size={20} />
          </div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Total Bookings</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.totalBookings || 0}</p>
        </div>

        <div className="p-6 text-white shadow-sm bg-gradient-to-br from-primary to-primary-dark rounded-2xl">
          <div className="flex items-center justify-center w-10 h-10 mb-3 text-white rounded-xl bg-white/20">
            <IndianRupee size={20} />
          </div>
          <h3 className="font-bold text-white/80 uppercase tracking-widest text-[10px] mb-1">Net Earnings</h3>
          <p className="text-3xl font-black text-white">₹{stats?.totalEarnings?.toLocaleString() || 0}</p>
        </div>

        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex items-center justify-center w-10 h-10 mb-3 text-orange-600 rounded-xl bg-orange-50">
            <TrendingUp size={20} />
          </div>
          <h3 className="font-bold text-gray-500 uppercase tracking-widest text-[10px] mb-1">Seat Occupancy</h3>
          <p className="text-3xl font-black text-gray-900">{stats?.occupancyRate || 0}%</p>
          <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full bg-orange-400"
              style={{ width: `${Math.min(stats?.occupancyRate || 0, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 mb-8 lg:grid-cols-2">
        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <h3 className="mb-6 font-bold text-gray-900">Booking Volume Trend</h3>
          <div className="h-56">
            {stats?.bookingsOverTime?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.bookingsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                  <RechartsTooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Line type="monotone" dataKey="value" stroke="#FF5C00" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">No booking data yet</div>
            )}
          </div>
        </div>

        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <h3 className="mb-6 font-bold text-gray-900">Top Routes by Revenue</h3>
          <div className="h-56">
            {stats?.tripPerformance?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.tripPerformance} layout="vertical" margin={{ top: 0, right: 10, bottom: 0, left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} vertical={true} stroke="#f3f4f6" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={70} />
                  <RechartsTooltip cursor={{ fill: "#f9fafb" }} contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">No route data yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-6 text-white bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl">
        <h3 className="mb-1 text-lg font-black">Manage Your Inventory</h3>
        <p className="mb-6 text-sm text-gray-400">Add buses, define routes, and create trips to start operations.</p>
        <div className="flex flex-wrap gap-3">
          <Link to="/operator/buses" className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm transition-colors">
            <Bus size={16} /> Manage Fleet <ArrowRight size={14} />
          </Link>
          <Link to="/operator/routes" className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm transition-colors">
            <Map size={16} /> Manage Routes <ArrowRight size={14} />
          </Link>
          <Link to="/operator/create-trip" className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl text-sm transition-colors shadow-lg shadow-primary/30">
            <Calendar size={16} /> Create Trips <ArrowRight size={14} />
          </Link>
          <Link to="/operator/reports" className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-sm transition-colors">
            <TrendingUp size={16} /> View Reports <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </OperatorLayout>
  );
}
