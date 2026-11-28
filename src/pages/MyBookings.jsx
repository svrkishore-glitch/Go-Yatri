import { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, InboxIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ListBookingCard from "../components/booking/ListBookingCard";
import SkeletonCard from "../components/common/SkeletonCard";
import { subscribeUserBookings } from "../services/bookingService";
import { useAuthStore } from "../store/authStore";

const TABS = ["Upcoming", "Completed", "Cancelled"];
const ITEMS_PER_PAGE = 5;

export default function MyBookings() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [allBookings, setAllBookings] = useState([]);

  // 1. Fetch Bookings
  useEffect(() => {
    if (!user?.uid) {
      Promise.resolve().then(() => {
        setAllBookings([]);
        setLoading(false);
      });
      return undefined;
    }

    Promise.resolve().then(() => setLoading(true));
    const unsubscribe = subscribeUserBookings(
      user.uid,
      (fetched) => {
        setAllBookings(fetched || []);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading bookings:", error);
        setAllBookings([]);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user?.uid]);

  // 2. Filter & Search Logic
  const filteredBookings = useMemo(() => {
    return allBookings.filter(booking => {
      // Status filter
      const stat = (booking.status || "confirmed").toLowerCase();
      let statusMatches = false;
      if (activeTab === "Upcoming") {
        statusMatches = stat === "confirmed" || stat === "pending";
      } else if (activeTab === "Completed") {
        statusMatches = stat === "completed";
      } else if (activeTab === "Cancelled") {
        statusMatches = stat === "cancelled";
      }

      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const searchMatches = 
        !searchQuery || 
        (booking.from?.toLowerCase() || "").includes(searchLower) ||
        (booking.to?.toLowerCase() || "").includes(searchLower) ||
        (booking.pnr?.toLowerCase() || "").includes(searchLower) ||
        (booking.operator?.toLowerCase() || "").includes(searchLower);

      return statusMatches && searchMatches;
    });
  }, [allBookings, activeTab, searchQuery]);

  // 3. Pagination Logic
  const totalBookings = filteredBookings.length;
  const totalPages = Math.ceil(totalBookings / ITEMS_PER_PAGE) || 1;
  const currentBookings = filteredBookings.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* 1. Header Area */}
      <div className="bg-white border-b border-gray-100 sticky top-0 md:static z-20 shadow-sm md:shadow-none">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-5 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
            
            <div className="shrink-0">
              <h1 className="text-2xl font-extrabold text-gray-900">My Bookings</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage and track all your trips</p>
            </div>

            {/* Search Bar */}
            <div className="flex items-center gap-3 w-full md:max-w-md">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by PNR, Route, Operator..."
                  className="w-full h-11 pl-10 pr-4 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all placeholder:text-gray-400 placeholder:font-normal"
                />
              </div>
              <button className="flex items-center justify-center w-11 h-11 shrink-0 text-gray-600 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors md:hidden">
                <SlidersHorizontal size={18} />
              </button>
            </div>

          </div>
        </div>

        {/* 2. Tabs */}
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          <div className="flex gap-2 md:gap-6 overflow-x-auto scrollbar-hide border-b-2 border-transparent">
            {TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`relative shrink-0 px-4 py-3.5 text-sm md:text-base font-bold transition-colors ${
                    isActive ? "text-primary" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  {tab}
                  {/* Badge count (optional visual enhancement) */}
                  {isActive && (
                    <div className="absolute bottom-[-1px] left-0 right-0 h-1 bg-primary rounded-t-full shadow-[0_-2px_10px_rgba(255,107,26,0.3)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Main Content Area */}
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-12">
        <div className="space-y-4 md:space-y-5">
          
          {loading ? (
            /* Loading Skeletons */
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : currentBookings.length === 0 ? (
            /* Empty State */
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 md:p-16 text-center">
              <div className="w-24 h-24 mx-auto bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <InboxIcon size={40} className="text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {searchQuery ? "No matches found" : `No ${activeTab.toLowerCase()} bookings`}
              </h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mb-8">
                {searchQuery 
                  ? "We couldn't find any bookings matching your search. Try different keywords." 
                  : "You haven't made any bookings yet. Start planning your next trip!"}
              </p>
              {!searchQuery && (
                <button 
                  onClick={() => navigate('/')}
                  className="px-8 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/25 transition-all"
                >
                  Start Booking
                </button>
              )}
            </div>
          ) : (
            /* Booking Cards */
            currentBookings.map((booking) => (
              <ListBookingCard key={booking.id || booking.bookingId} booking={booking} />
            ))
          )}

        </div>

        {/* 4. Pagination */}
        {totalBookings > ITEMS_PER_PAGE && (
          <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-sm font-medium text-gray-500">
              Showing <span className="text-gray-900 font-bold">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="text-gray-900 font-bold">{Math.min(currentPage * ITEMS_PER_PAGE, totalBookings)}</span> of <span className="text-gray-900 font-bold">{totalBookings}</span> bookings
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <ChevronLeft size={18} />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl text-sm font-extrabold transition-all ${
                      currentPage === page
                        ? "bg-primary text-white shadow-md shadow-primary/30"
                        : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-40 disabled:hover:bg-transparent transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
