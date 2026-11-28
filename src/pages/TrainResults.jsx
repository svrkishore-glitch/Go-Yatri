import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { 
  ArrowLeft, Bell, ChevronDown, ChevronLeft, ChevronRight, 
  ArrowUpDown, SlidersHorizontal, Headphones, RefreshCw, Train as TrainIcon 
} from "lucide-react";
import { searchTrains, sortTrains, filterTrains, tagTrains } from "../services/trains/trainSearchService";
import SkeletonCard from "../components/common/SkeletonCard";
import EmptyState from "../components/common/EmptyState";
import TrainCard from "../components/train/TrainCard";

export default function TrainResults() {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = location.state?.searchParams || { 
    from: "NDLS", fromObj: { name: "New Delhi" }, 
    to: "CSMT", toObj: { name: "Chhatrapati Shivaji Terminus" }, 
    date: new Date().toISOString().split("T")[0],
    cabinClass: "All Classes",
    quota: "General"
  };

  const [sortBy, setSortBy] = useState("Recommended");
  const [showSort, setShowSort] = useState(false);
  const [priceRange, setPriceRange] = useState([300, 3000]);
  const [depFilters, setDepFilters] = useState([]);
  const [classFilters, setClassFilters] = useState([]);
  const [typeFilters, setTypeFilters] = useState([]);
  const [allTrains, setAllTrains] = useState([]);
  const [trainData, setTrainData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    async function loadTrips() {
      setLoading(true);
      try {
        const fetchedTrains = await searchTrains(searchParams);
        // If they have random generated names or fares it might be fallback
        if (fetchedTrains.length > 0 && String(fetchedTrains[0].id).startsWith("TR")) {
          setIsFallback(true);
        }
        setAllTrains(fetchedTrains);
      } catch (error) {
        console.error("Error fetching trains:", error);
      } finally {
        setLoading(false);
      }
    }
    loadTrips();
  }, [searchParams.from, searchParams.to, searchParams.date]);

  // Apply filters & sorting whenever dependencies change
  useEffect(() => {
    let result = filterTrains(allTrains, { classes: classFilters, depTime: depFilters });
    
    // Sort mapping
    let sortKey = "price";
    if (sortBy === "Recommended") sortKey = "early_dep";
    else if (sortBy === "Price: Low to High") sortKey = "price";
    else if (sortBy === "Duration") sortKey = "duration";
    else if (sortBy === "Departure") sortKey = "early_dep";

    result = sortTrains(result, sortKey);
    result = tagTrains(result);

    if (sortBy === "Price: High to Low") result.reverse(); // simple reverse for high to low

    setTrainData(result);
  }, [allTrains, classFilters, depFilters, sortBy]);

  const toggleFilter = (arr, setArr, val) => {
    setArr(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val]);
  };

  const handleSelect = (train, cls) => {
    navigate("/train/passenger-details", { 
      state: { train, searchParams, selectedClass: cls } 
    });
  };

  const sortOptions = ["Recommended", "Price: Low to High", "Price: High to Low", "Duration", "Departure"];

  return (
    <div className="min-h-screen bg-surface">
      
      {/* Route Banner (Responsive) */}
      <div className="bg-secondary px-4 py-4 md:py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-4">
          
          {/* Mobile Text */}
          <div className="md:hidden flex items-center justify-between mb-2">
            <div>
              <p className="text-white font-bold text-lg">{searchParams.fromObj?.name} <span className="text-gray-400 mx-1">→</span> {searchParams.toObj?.name}</p>
            </div>
            <button onClick={() => navigate("/")} className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg text-white text-xs font-semibold">Edit Search ✏️</button>
          </div>
          <p className="md:hidden text-gray-400 text-xs">📅 {new Date(searchParams.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} • {searchParams.cabinClass}</p>



          {/* Desktop Search Summary */}
          <div className="hidden md:flex flex-1 items-center gap-4">
            <div className="flex-1 bg-secondary-light rounded-xl px-5 py-3">
              <p className="text-[11px] text-gray-400 mb-0.5">From</p>
              <p className="text-white font-bold text-base">{searchParams.fromObj?.name}</p>
              <p className="text-gray-400 text-xs">{searchParams.from}</p>
            </div>
            <button className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all"><RefreshCw size={18} className="text-white" /></button>
            <div className="flex-1 bg-secondary-light rounded-xl px-5 py-3">
              <p className="text-[11px] text-gray-400 mb-0.5">To</p>
              <p className="text-white font-bold text-base">{searchParams.toObj?.name}</p>
              <p className="text-gray-400 text-xs">{searchParams.to}</p>
            </div>
            <div className="bg-secondary-light rounded-xl px-5 py-3 min-w-[180px]">
              <p className="text-[11px] text-gray-400 mb-0.5">Journey Date</p>
              <p className="text-white font-bold text-base flex items-center gap-2">📅 {new Date(searchParams.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              <p className="text-gray-400 text-xs">{new Date(searchParams.date).toLocaleDateString('en-GB', { weekday: 'long' })} • {searchParams.quota}</p>
            </div>
            <button onClick={() => navigate("/")} className="h-12 px-6 bg-white text-secondary font-bold text-sm rounded-xl hover:bg-gray-50 transition-colors">Edit Search</button>
          </div>


        </div>
      </div>

      {/* Filter Row (Mobile) */}
      <div className="md:hidden px-4 py-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button className="flex items-center gap-1.5 px-3.5 py-2 bg-white rounded-xl border border-gray-200 shadow-sm shrink-0">
            <SlidersHorizontal size={14} className="text-primary" />
            <span className="text-sm font-medium text-gray-700">Filter</span>
            <span className="bg-primary text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center ml-1">2</span>
          </button>
          {["Class", "Time", "Quota", "Sort"].map(label => (
            <button key={label} className="flex items-center gap-1 px-3.5 py-2 bg-white rounded-xl border border-gray-200 shadow-sm shrink-0">
              <span className="text-sm font-medium text-gray-700">{label}</span>
              <ChevronDown size={14} className="text-gray-400" />
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Filters (Desktop) */}
        <div className="hidden md:block w-[260px] shrink-0 sticky top-24 self-start">
          <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-secondary">Filters</h3>
              <button className="text-xs font-semibold text-primary hover:underline">Clear All</button>
            </div>

            {/* Price Range */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-secondary">Price Range</h4>
                <span className="text-xs text-gray-500">₹ {priceRange[0]} - ₹ {priceRange[1]}</span>
              </div>
              <input type="range" min={300} max={3000} value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], +e.target.value])} className="w-full accent-primary" />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1"><span>₹300</span><span>₹3000</span></div>
            </div>

            {/* Departure Time */}
            <div className="mb-5">
              <h4 className="text-sm font-semibold text-secondary mb-3">Departure Time</h4>
              {[["Early Morning (12 AM - 6 AM)", 4], ["Morning (6 AM - 12 PM)", 8], ["Afternoon (12 PM - 6 PM)", 7], ["Evening (6 PM - 12 AM)", 5]].map(([label, count]) => (
                <label key={label} className="flex items-center gap-2 py-1.5 cursor-pointer hover:bg-gray-50 rounded-md px-1 transition-colors">
                  <input type="checkbox" checked={depFilters.includes(label)} onChange={() => toggleFilter(depFilters, setDepFilters, label)} className="w-4 h-4 accent-primary rounded" />
                  <span className="text-sm text-gray-600 flex-1">{label}</span>
                  <span className="text-xs text-gray-400">{count}</span>
                </label>
              ))}
            </div>

            {/* Class */}
            <div className="mb-5">
              <h4 className="text-sm font-semibold text-secondary mb-3">Class</h4>
              {[["SL", 9], ["3A", 12], ["2A", 8], ["1A", 3]].map(([label, count]) => (
                <label key={label} className="flex items-center gap-2 py-1.5 cursor-pointer hover:bg-gray-50 rounded-md px-1 transition-colors">
                  <input type="checkbox" checked={classFilters.includes(label)} onChange={() => toggleFilter(classFilters, setClassFilters, label)} className="w-4 h-4 accent-primary rounded" />
                  <span className="text-sm text-gray-600 flex-1">{label}</span>
                  <span className="text-xs text-gray-400">{count}</span>
                </label>
              ))}
            </div>

            {/* Train Types */}
            <div>
              <h4 className="text-sm font-semibold text-secondary mb-3">Train Types</h4>
              {[["Express", 14], ["Superfast", 6], ["Shatabdi", 2], ["Duronto", 2]].map(([label, count]) => (
                <label key={label} className="flex items-center gap-2 py-1.5 cursor-pointer hover:bg-gray-50 rounded-md px-1 transition-colors">
                  <input type="checkbox" checked={typeFilters.includes(label)} onChange={() => toggleFilter(typeFilters, setTypeFilters, label)} className="w-4 h-4 accent-primary rounded" />
                  <span className="text-sm text-gray-600 flex-1">{label}</span>
                  <span className="text-xs text-gray-400">{count}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {isFallback && !loading && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
              <Bell size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-800">Live API limit reached.</p>
                <p className="text-xs text-amber-700 mt-0.5">Showing simulated train inventory. Booking flow will still function normally.</p>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <p className="text-sm md:text-lg font-bold text-secondary">
              <span className="text-primary">{trainData.length}</span> Trains Found
            </p>
            <div className="hidden md:block relative">
              <button onClick={() => setShowSort(!showSort)} className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 hover:border-primary/50 transition-colors shadow-sm">
                <span className="text-sm text-gray-500">Sort by:</span>
                <span className="text-sm font-medium text-secondary">{sortBy}</span>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {showSort && (
                <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                  {sortOptions.map(opt => (
                    <button key={opt} onClick={() => { setSortBy(opt); setShowSort(false); }} className={`w-full text-left px-4 py-2.5 text-sm ${sortBy === opt ? "text-primary font-semibold bg-primary/5" : "text-gray-700 hover:bg-gray-50"}`}>{opt}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Train Cards */}
          <div className="space-y-3 md:space-y-4 pb-20 md:pb-0">
            {loading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : trainData.length === 0 ? (
              <EmptyState
                icon={TrainIcon}
                title="No Trains Found"
                message="We couldn't find any trains matching your search criteria. Try adjusting your filters or searching for a different date."
                actionText="Reset Filters"
                onAction={() => window.location.reload()}
              />
            ) : (
              trainData.map(train => (
                <TrainCard key={train.id} train={train} onSelect={handleSelect} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom (Mobile) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 py-3 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-xs text-gray-500">Sort by</p>
          <p className="text-sm font-semibold text-secondary">{sortBy} <ChevronDown size={12} className="inline text-gray-400" /></p>
        </div>
        <button className="px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-sm rounded-xl flex items-center gap-1.5 shadow-md shadow-primary/25">
          <ArrowUpDown size={14} />Sort Results
        </button>
      </div>

    </div>
  );
}
