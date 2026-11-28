import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { getAllBookings } from "../services/adminService";
import { Loader2, Search, Filter } from "lucide-react";
import toast from "react-hot-toast";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    try {
      const data = await getAllBookings();
      setBookings(data);
    } catch (error) {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.id.toLowerCase().includes(search.toLowerCase()) || 
      b.userName?.toLowerCase().includes(search.toLowerCase()) ||
      b.email?.toLowerCase().includes(search.toLowerCase()) ||
      b.pnr?.toLowerCase().includes(search.toLowerCase());
      
    const matchesStatus = statusFilter === "all" || b.status?.toLowerCase() === statusFilter.toLowerCase();
    
    let bookedBy = "user";
    if (b.bookedByRole === "operator") bookedBy = "operator";

    const matchesRole = roleFilter === "all" || bookedBy === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Bookings Management</h2>
          <p className="text-gray-500 mt-1">View and manage platform bookings</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:w-64">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search PNR, ID, User..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-medium transition-all"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select 
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className="w-full sm:w-auto pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold text-gray-700 transition-all appearance-none cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="user">Users</option>
              <option value="operator">Operators</option>
            </select>
          </div>
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto px-4 py-2 bg-white border border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none text-sm font-bold text-gray-700 transition-all appearance-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 size={24} className="text-primary animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[11px] tracking-wider font-bold border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4">Booking ID / PNR</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Route / Type</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{booking.id.substring(0, 8).toUpperCase()}</p>
                        <p className="text-xs text-gray-500 font-mono">{booking.pnr || "N/A"}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{booking.userName || booking.email || "Guest"}</p>
                        <p className="text-xs text-gray-500">{booking.phone || ""}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{booking.from} <span className="text-gray-400 mx-1">→</span> {booking.to}</p>
                        <p className="text-xs font-bold text-primary uppercase">{booking.type || "Bus"}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        {booking.date || (booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : "Unknown")}
                      </td>
                      <td className="px-6 py-4 font-black text-gray-900">
                        ₹{booking.price || booking.total || 0}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-full ${
                          booking.status?.toLowerCase() === "confirmed" ? "bg-green-100 text-green-700" :
                          booking.status?.toLowerCase() === "cancelled" ? "bg-red-100 text-red-700" :
                          "bg-amber-100 text-amber-700"
                        }`}>
                          {booking.status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No bookings found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
