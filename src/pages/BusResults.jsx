import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Bus as BusIcon, Clock, IndianRupee, Star
} from "lucide-react";
import { searchTrips } from "../services/tripService";

import SearchSummary from "../components/bus/SearchSummary";
import BusCard from "../components/bus/BusCard";
import FilterSidebar from "../components/bus/FilterSidebar";
import SkeletonCard from "../components/common/SkeletonCard";
import EmptyState from "../components/common/EmptyState";

const ITEMS_PER_PAGE = 10;
const cityLabel = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.name || value.city || value.code || "";
};

const cityDescription = (value) => {
  if (!value || typeof value === "string") return "";
  return value.desc || value.name || value.city || "";
};

export default function BusResults() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");
  const [showSort, setShowSort] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const routeInfo = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const route = location.state?.route || {};
    const from = cityLabel(route.from) || params.get("from") || "";
    const to = cityLabel(route.to) || params.get("to") || "";
    return {
      from,
      fromFull: route.fromFull || cityDescription(route.from),
      to,
      toFull: route.toFull || cityDescription(route.to),
      date: route.date || params.get("date") || "",
      travelers: Number(route.travelers || params.get("travelers") || 1),
      totalBuses: buses.length
    };
  }, [location.search, location.state, buses.length]);

  useEffect(() => {
    let isMounted = true;
    async function loadTrips() {
      if (!routeInfo.from || !routeInfo.to || !routeInfo.date) {
        setBuses([]);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const fetchedBuses = await searchTrips("bus", routeInfo.from, routeInfo.to, routeInfo.date);
        if (isMounted) {
          setBuses(fetchedBuses);
          setCurrentPage(1);
        }
      } catch (error) {
        console.error("Error fetching buses:", error);
        if (isMounted) setBuses([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadTrips();
    return () => { isMounted = false; };
  }, [routeInfo.from, routeInfo.to, routeInfo.date]);

  const sortOptions = [
    { value: "recommended", label: "Recommended" },
    { value: "price_low", label: "Cheapest", icon: IndianRupee },
    { value: "departure", label: "Early Departure", icon: Clock },
    { value: "rating", label: "Top Rated", icon: Star },
  ];

  const sortedBuses = [...buses].sort((a, b) => {
    switch (sortBy) {
      case "price_low": return a.price - b.price;
      case "price_high": return b.price - a.price;
      case "rating": return b.rating - a.rating;
      default: return 0;
    }
  });

  const totalPages = Math.ceil(buses.length / ITEMS_PER_PAGE) || 1;
  const startItem = buses.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, buses.length);

  const handleViewSeats = (bus) => {
    navigate("/bus/seats", {
      state: {
        bus,
        route: routeInfo,
        fromOrder: bus.fromStopOrder,
        toOrder: bus.toStopOrder,
        segment: {
          price: bus.price,
          distance: bus.distance,
        },
        seatCollection: bus.seatCollection,
      },
    });
  };

  return (
    <div className="min-h-screen bg-surface">
      <SearchSummary route={routeInfo} onEditSearch={() => navigate("/")} />

      <div className="md:hidden px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button onClick={() => setFilterOpen(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-white rounded-xl border border-gray-200 shadow-sm shrink-0">
            <SlidersHorizontal size={14} className="text-primary" />
            <span className="text-sm font-medium text-gray-700">Filter</span>
            <span className="bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center ml-0.5 min-w-[18px] h-[18px]">2</span>
          </button>
          {["Price", "Time", "Sort By"].map((label) => (
            <button key={label} className="flex items-center gap-1 px-3.5 py-2 bg-white rounded-xl border border-gray-200 shadow-sm shrink-0">
              <span className="text-sm font-medium text-gray-700">{label}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 md:hidden flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-secondary">
          <span className="text-primary">{buses.length}</span> Buses Found
        </p>
      </div>

      <div className="max-w-7xl mx-auto md:px-6 md:py-4">
        <div className="flex gap-6">
          <FilterSidebar isOpen={filterOpen} onClose={() => setFilterOpen(false)} />
          <div className="flex-1 min-w-0">
            <div className="hidden md:flex flex-col gap-3 mb-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">{buses.length} Buses found</h2>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0 mr-1">Sort By:</span>
                {sortOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                      sortBy === opt.value
                        ? "bg-primary/10 border-primary text-primary"
                        : "bg-white border-gray-200 text-gray-600 hover:border-primary/40 hover:bg-gray-50"
                    }`}
                  >
                    {opt.icon && <opt.icon size={14} className={sortBy === opt.value ? "text-primary" : "text-gray-400"} />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 px-4 md:px-0 pb-24 md:pb-4">
              {loading ? (
                <SkeletonCard count={3} />
              ) : buses.length === 0 ? (
                <EmptyState
                  icon={BusIcon}
                  title="No Buses Found"
                  message="Try adjusting your filters or search date."
                  onAction={() => navigate("/")}
                />
              ) : (
                sortedBuses.slice(startItem - 1, endItem).map((bus) => (
                  <BusCard key={bus.id} bus={bus} onViewSeats={handleViewSeats} />
                ))
              )}
            </div>

            <div className="hidden md:flex items-center justify-between px-0 py-4 border-t border-gray-200 mt-2">
              <p className="text-sm text-gray-500">Showing {startItem} - {endItem} of {buses.length} buses</p>
              <div className="flex items-center gap-1">
                <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-2 border border-gray-200 rounded-lg disabled:opacity-40"><ChevronLeft size={16} /></button>
                <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="p-2 border border-gray-200 rounded-lg disabled:opacity-40"><ChevronRight size={16} /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
