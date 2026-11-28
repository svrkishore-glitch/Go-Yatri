import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import { 
  IndianRupee, ArrowUpRight, History, UserCheck, 
  CreditCard, Loader2, Search, Filter, TrendingUp, Shield,
  ExternalLink, CheckCircle2, AlertCircle, Calendar, Plus, X,
  ArrowDownRight, BarChart3, PieChart as PieChartIcon, Activity
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from "recharts";
import { getRevenueStats, getTransferHistory, recordPayout } from "../services/adminService";
import toast from "react-hot-toast";

const COLORS = ['#FF5C00', '#0ea5e9', '#10b981', '#f59e0b'];

export default function Revenue() {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [selectedOperator, setSelectedOperator] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutRef, setPayoutRef] = useState("");
  const [payoutNote, setPayoutNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [revData, histData] = await Promise.all([
        getRevenueStats(),
        getTransferHistory()
      ]);
      setStats(revData);
      setHistory(histData);
    } catch (err) {
      toast.error("Failed to load revenue data");
    } finally {
      setLoading(false);
    }
  }

  const handlePayoutSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOperator || !payoutAmount) return;

    if (Number(payoutAmount) > selectedOperator.pendingAmount) {
      return toast.error("Payout amount exceeds pending balance");
    }

    try {
      setIsProcessing(true);
      await recordPayout({
        operatorId: selectedOperator.id,
        operatorName: selectedOperator.name,
        amount: Number(payoutAmount),
        referenceId: payoutRef,
        note: payoutNote,
        date: new Date().toISOString()
      });

      toast.success("Payout recorded successfully");
      setIsPayoutModalOpen(false);
      resetPayoutForm();
      loadData();
    } catch (err) {
      toast.error("Failed to record payout");
    } finally {
      setIsProcessing(false);
    }
  };

  const resetPayoutForm = () => {
    setSelectedOperator(null);
    setPayoutAmount("");
    setPayoutRef("");
    setPayoutNote("");
  };

  const openPayoutModal = (op) => {
    setSelectedOperator(op);
    setPayoutAmount(Math.floor(op.pendingAmount).toString());
    setIsPayoutModalOpen(true);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Advanced Revenue Analytics</h2>
          <p className="text-gray-500 mt-1">Comprehensive financial performance and operator settlements</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <Calendar size={18} className="text-gray-400" />
          <span className="text-sm font-bold text-gray-600">Last 30 Days</span>
          <div className="w-px h-4 bg-gray-100 mx-2" />
          <Activity size={18} className="text-green-500" />
          <span className="text-xs font-black text-green-600 uppercase">Live</span>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          icon={<TrendingUp size={24} />} 
          label="Total Gross Revenue" 
          value={`₹${stats?.totalRevenue?.toLocaleString()}`} 
          sub="Platform-wide bookings"
          color="primary"
        />
        <StatCard 
          icon={<IndianRupee size={24} />} 
          label="Platform Profit" 
          value={`₹${stats?.totalProfit?.toLocaleString()}`} 
          sub="Net earnings after payouts"
          color="emerald"
          trend="+12.5%"
        />
        <StatCard 
          icon={<Shield size={24} />} 
          label="Tax Collected (GST)" 
          value={`₹${stats?.totalTax?.toLocaleString()}`} 
          sub="To be paid to Government"
          color="orange"
        />
        <StatCard 
          icon={<AlertCircle size={24} />} 
          label="Pending Payouts" 
          value={`₹${stats?.totalPending?.toLocaleString()}`} 
          sub="Awaiting operator settlement"
          color="amber"
          isUrgent={stats?.totalPending > 10000}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-8">
        {/* Revenue vs Profit Chart */}
        <div className="xl:col-span-2 bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-black text-gray-900">Financial Growth Trend</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Daily Revenue & Profit Analysis</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-[10px] font-black text-gray-500 uppercase">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-black text-gray-500 uppercase">Profit</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.dailyStats || []}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5C00" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#FF5C00" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                  tickFormatter={(str) => {
                    const d = new Date(str);
                    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                  }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                  tickFormatter={(val) => `₹${val/1000}k`}
                />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                  itemStyle={{fontSize: '12px', fontWeight: 900}}
                />
                <Area type="monotone" dataKey="revenue" stroke="#FF5C00" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorProf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
          <h3 className="text-lg font-black text-gray-900 mb-8 flex items-center gap-2">
            <PieChartIcon size={20} className="text-primary" />
            Category Mix
          </h3>
          <div className="space-y-6">
            {Object.entries(stats?.categoryBreakdown || {}).map(([cat, data], idx) => (
              <div key={cat} className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      cat === 'bus' ? 'bg-blue-50 text-blue-600' : 
                      cat === 'flight' ? 'bg-purple-50 text-purple-600' : 'bg-orange-50 text-orange-600'
                    }`}>
                      {cat === 'bus' ? <IndianRupee size={16} /> : 
                       cat === 'flight' ? <ArrowUpRight size={16} /> : <TrendingUp size={16} />}
                    </div>
                    <span className="text-sm font-black text-gray-900 uppercase tracking-tight">{cat}s</span>
                  </div>
                  <span className="text-xs font-black text-gray-400">₹{data.revenue.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        cat === 'bus' ? 'bg-blue-500' : cat === 'flight' ? 'bg-purple-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${stats.totalRevenue > 0 ? (data.revenue / stats.totalRevenue * 100).toFixed(0) : 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-gray-900 min-w-[30px]">
                    {stats.totalRevenue > 0 ? (data.revenue / stats.totalRevenue * 100).toFixed(0) : 0}%
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px]">
                  <span className="font-bold text-gray-400">Profit Margin</span>
                  <span className="font-black text-green-600">{data.revenue > 0 ? (data.profit / data.revenue * 100).toFixed(1) : 0}%</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 pt-8 border-t border-gray-50">
             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white">
                   <TrendingUp size={20} />
                 </div>
                 <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Efficiency</p>
                   <p className="text-sm font-black text-gray-900">{(stats.totalProfit / stats.totalRevenue * 100).toFixed(1)}% Yield</p>
                 </div>
               </div>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Operator Breakdown */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-gray-900">Operator Settlement</h3>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Earnings and Transfer Management</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-full border border-gray-100">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Live Ledger</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-black tracking-wider">
                  <tr>
                    <th className="px-8 py-5">Operator</th>
                    <th className="px-6 py-5">Comm.</th>
                    <th className="px-6 py-5">Total Earned</th>
                    <th className="px-6 py-5">Paid</th>
                    <th className="px-6 py-5">Pending</th>
                    <th className="px-8 py-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {stats?.operatorBreakdown?.map((op) => (
                    <tr key={op.id} className="hover:bg-gray-50/80 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-black text-gray-400 group-hover:bg-primary group-hover:text-white transition-all">
                            {op.name.charAt(0)}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-900">{op.name}</span>
                            <span className="text-[10px] text-gray-400 font-medium">{op.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-black rounded-lg">
                          {op.commissionRate}%
                        </span>
                      </td>
                      <td className="px-6 py-5 font-black text-gray-700">₹{op.totalEarnings.toLocaleString()}</td>
                      <td className="px-6 py-5 font-bold text-green-600">₹{op.paidAmount.toLocaleString()}</td>
                      <td className="px-6 py-5 font-bold text-amber-600">
                        {op.pendingAmount > 0 ? `₹${op.pendingAmount.toLocaleString()}` : '—'}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button 
                          disabled={op.pendingAmount <= 0}
                          onClick={() => openPayoutModal(op)}
                          className="px-5 py-2.5 bg-gray-900 text-white text-[10px] font-black uppercase rounded-xl hover:bg-primary transition-all disabled:opacity-30 disabled:bg-gray-200 disabled:text-gray-400 shadow-lg shadow-gray-200 disabled:shadow-none"
                        >
                          Payout
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Transfer History */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden sticky top-8">
            <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <History size={20} />
                </div>
                <h3 className="text-xl font-black text-gray-900">Recent Payouts</h3>
              </div>
            </div>
            <div className="p-2 overflow-y-auto max-h-[600px] custom-scrollbar">
              {history.map((t) => (
                <div key={t.id} className="p-6 hover:bg-gray-50 rounded-[2rem] transition-all border-b border-gray-50 last:border-0 group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-gray-900 group-hover:text-primary transition-colors">{t.operatorName}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1 mt-1">
                        <Calendar size={10} />
                        {new Date(t.date || t.createdAt?.toDate()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                    <span className="text-sm font-black text-gray-900">₹{t.amount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="px-2 py-0.5 bg-green-50 text-green-600 text-[9px] font-black uppercase rounded-lg border border-green-100 flex items-center gap-1">
                       <CheckCircle2 size={10} /> Paid
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium truncate max-w-[120px]">Ref: {t.referenceId || "N/A"}</span>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="py-20 text-center text-gray-400 font-bold">No payouts recorded yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payout Modal */}
      {isPayoutModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setIsPayoutModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-10 py-10 border-b border-gray-50 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Record Payout</h2>
                <p className="text-sm text-gray-500 font-medium mt-1">Operator: {selectedOperator?.name}</p>
              </div>
              <button onClick={() => setIsPayoutModalOpen(false)} className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-gray-900 bg-gray-50 rounded-2xl transition-all">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handlePayoutSubmit} className="p-10 space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Transfer Amount (₹)</label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                    <IndianRupee size={24} />
                  </div>
                  <input 
                    required 
                    type="number" 
                    value={payoutAmount} 
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    max={selectedOperator?.pendingAmount}
                    placeholder="0.00"
                    className="w-full h-16 pl-14 pr-6 bg-gray-50 border border-gray-100 rounded-3xl focus:border-primary focus:bg-white focus:ring-8 focus:ring-primary/5 outline-none font-black text-gray-900 transition-all text-2xl"
                  />
                </div>
                <div className="flex items-center justify-between px-1">
                  <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest">Max: ₹{selectedOperator?.pendingAmount.toLocaleString()}</p>
                  <button type="button" onClick={() => setPayoutAmount(Math.floor(selectedOperator?.pendingAmount).toString())} className="text-[10px] font-black text-primary uppercase">Use Max</button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Transaction Reference</label>
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary transition-colors">
                    <CreditCard size={24} />
                  </div>
                  <input 
                    required 
                    type="text" 
                    value={payoutRef} 
                    onChange={(e) => setPayoutRef(e.target.value)}
                    placeholder="UTR / Transaction ID"
                    className="w-full h-16 pl-14 pr-6 bg-gray-50 border border-gray-100 rounded-3xl focus:border-primary focus:bg-white outline-none font-bold text-gray-900 transition-all"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  type="submit" 
                  disabled={isProcessing}
                  className="flex-1 h-16 bg-gray-900 text-white font-black uppercase tracking-widest rounded-[1.5rem] hover:bg-primary shadow-2xl shadow-gray-200 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={24} /> : (
                    <>
                      <CheckCircle2 size={24} />
                      Release Payment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function StatCard({ icon, label, value, sub, color, trend, isUrgent }) {
  const colors = {
    primary: "bg-primary/10 text-primary border-primary/20",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    amber: isUrgent ? "bg-red-50 text-red-600 border-red-100 animate-pulse" : "bg-amber-50 text-amber-600 border-amber-100",
  };

  const valColors = {
    primary: "text-secondary",
    emerald: "text-emerald-700",
    orange: "text-gray-900",
    amber: isUrgent ? "text-red-700" : "text-amber-700",
  };

  return (
    <div className={`bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md group`}>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 ${colors[color]}`}>
        {icon}
      </div>
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em]">{label}</p>
        {trend && (
          <span className="flex items-center gap-0.5 text-[10px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
            <ArrowUpRight size={10} /> {trend}
          </span>
        )}
      </div>
      <h3 className={`text-3xl font-black ${valColors[color]}`}>{value}</h3>
      <p className="text-xs text-gray-500 mt-2 font-medium">{sub}</p>
    </div>
  );
}
