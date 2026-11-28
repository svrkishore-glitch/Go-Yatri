import { useEffect, useState } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorAnalytics } from "../services/analyticsService";
import { getOperatorRoutes } from "../services/operatorService";
import { 
  Loader2, TrendingUp, BookMarked, CalendarCheck, IndianRupee, 
  ArrowUpRight, Wallet, Receipt, Clock, CheckCircle2, History,
  LayoutDashboard, MapPin, BarChart3, Activity
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area 
} from "recharts";
import toast from "react-hot-toast";

export default function OperatorReports() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [routeCount, setRouteCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    try {
      setLoading(true);
      const [analyticsData, routes] = await Promise.all([
        getOperatorAnalytics(user.uid),
        getOperatorRoutes(user.uid)
      ]);
      setStats(analyticsData);
      setRouteCount(routes.length);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load reports data");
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
      <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Earnings & Analytics</h2>
          <p className="mt-1 text-gray-500 font-medium">Detailed financial performance and operational audit</p>
        </div>
        <div className="flex items-center gap-4 bg-white border border-gray-100 p-2 rounded-2xl shadow-sm">
          {stats?.commissionRate !== undefined && (
            <div className="flex flex-col items-end px-4 border-r border-gray-100">
               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform Fee</span>
               <span className="text-xs font-bold text-primary">{stats.commissionRate}%</span>
            </div>
          )}
          <div className="flex flex-col items-end px-4 border-r border-gray-100">
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Operator ID</span>
             <span className="text-xs font-bold text-gray-900">{user?.uid?.substring(0, 12)}...</span>
          </div>
          <div className="px-4">
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Routes</span>
             <p className="text-lg font-black text-primary leading-none">{routeCount}</p>
          </div>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <FinanceCard 
          icon={<Wallet size={24} />} 
          label="Gross Revenue" 
          value={`₹${stats?.totalRevenue?.toLocaleString()}`} 
          sub="Total customer payments"
          color="blue"
        />
        <FinanceCard 
          icon={<Receipt size={24} />} 
          label="Net Earnings" 
          value={`₹${stats?.totalEarnings?.toLocaleString()}`} 
          sub="After platform commission"
          color="emerald"
        />
        <FinanceCard 
          icon={<CheckCircle2 size={24} />} 
          label="Total Paid" 
          value={`₹${stats?.totalPaid?.toLocaleString()}`} 
          sub="Already transferred"
          color="indigo"
        />
        <FinanceCard 
          icon={<Clock size={24} />} 
          label="Pending Payout" 
          value={`₹${stats?.pendingPayout?.toLocaleString()}`} 
          sub="Awaiting settlement"
          color="amber"
          isUrgent={stats?.pendingPayout > 0}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Booking Trend Chart */}
        <div className="xl:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-black text-gray-900">Performance Over Time</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Daily Ticket Sales Analysis</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-primary/5 text-primary rounded-full border border-primary/10">
               <TrendingUp size={14} />
               <span className="text-[10px] font-black uppercase">Trend</span>
            </div>
          </div>
          <div className="h-[300px]">
             {stats?.bookingsOverTime?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.bookingsOverTime}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF5C00" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#FF5C00" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                    />
                    <Tooltip 
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                      itemStyle={{fontSize: '12px', fontWeight: 900}}
                    />
                    <Area type="monotone" dataKey="value" stroke="#FF5C00" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
             ) : (
                <div className="flex items-center justify-center h-full text-gray-400 font-bold uppercase text-xs tracking-widest">No history available</div>
             )}
          </div>
        </div>

        {/* Operational Stats */}
        <div className="space-y-6">
           <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[60px] translate-x-1/2 -translate-y-1/2" />
              <h3 className="text-lg font-black mb-6 flex items-center gap-2">
                 <Activity size={20} className="text-primary" /> Efficiency Metrics
              </h3>
              <div className="space-y-6 relative z-10">
                 <div className="flex items-center justify-between">
                    <div>
                       <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Total Trips</p>
                       <p className="text-2xl font-black">{stats?.totalTrips}</p>
                    </div>
                    <CalendarCheck className="text-white/20" size={32} />
                 </div>
                 <div className="flex items-center justify-between">
                    <div>
                       <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Total Bookings</p>
                       <p className="text-2xl font-black">{stats?.totalBookings}</p>
                    </div>
                    <BookMarked className="text-white/20" size={32} />
                 </div>
                 <div className="pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                       <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Seat Occupancy</span>
                       <span className="text-xs font-black text-primary">{stats?.occupancyRate}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-primary rounded-full transition-all duration-1000" 
                         style={{ width: `${stats?.occupancyRate}%` }}
                       />
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
              <h3 className="text-lg font-black text-gray-900 mb-6 flex items-center gap-2">
                 <MapPin size={20} className="text-primary" /> Top Routes
              </h3>
              <div className="space-y-4">
                 {stats?.tripPerformance?.map((route, i) => (
                    <div key={i} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                       <div className="flex flex-col">
                          <span className="text-sm font-black text-gray-900 group-hover:text-primary transition-colors">{route.name}</span>
                          <span className="text-[10px] font-bold text-gray-400 uppercase">{route.bookings} Bookings</span>
                       </div>
                       <span className="text-sm font-black text-gray-700">₹{route.revenue?.toLocaleString()}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>

      {/* Payout History Ledger */}
      <div className="mt-8 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-gray-900">Payout History</h3>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Chronological Record of Settlements</p>
          </div>
          <History className="text-gray-300" size={24} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="px-8 py-5">Date</th>
                <th className="px-6 py-5">Reference ID</th>
                <th className="px-6 py-5">Amount</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-8 py-5 text-right">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats?.payouts?.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900">
                        {new Date(p.date || p.createdAt?.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {new Date(p.date || p.createdAt?.toDate()).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] font-black rounded-lg border border-gray-200">
                      {p.referenceId}
                    </span>
                  </td>
                  <td className="px-6 py-5 font-black text-gray-900 text-lg">₹{p.amount.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className="flex items-center gap-1.5 text-green-600 text-[10px] font-black uppercase">
                      <CheckCircle2 size={14} /> Completed
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right text-xs text-gray-500 font-medium italic">
                    {p.note || "No notes"}
                  </td>
                </tr>
              ))}
              {(!stats?.payouts || stats.payouts.length === 0) && (
                <tr>
                  <td colSpan="5" className="px-8 py-12 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
                    No payouts recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </OperatorLayout>
  );
}

function FinanceCard({ icon, label, value, sub, color, isUrgent }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    amber: isUrgent ? "bg-amber-50 text-amber-600 border-amber-100 animate-pulse" : "bg-gray-50 text-gray-400 border-gray-100",
  };

  const valColors = {
    blue: "text-gray-900",
    emerald: "text-emerald-700",
    indigo: "text-indigo-700",
    amber: isUrgent ? "text-amber-700" : "text-gray-400",
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md group">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${colors[color]}`}>
        {icon}
      </div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className={`text-3xl font-black ${valColors[color]}`}>{value}</h3>
      <p className="text-xs text-gray-500 mt-2 font-medium">{sub}</p>
    </div>
  );
}
