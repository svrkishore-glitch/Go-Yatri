import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft, SlidersHorizontal, ArrowUpDown, Plane, ChevronDown,
  RefreshCw, Zap, TrendingDown, Clock, X, ChevronUp, Wifi,
  AlertCircle, Luggage
} from "lucide-react";
import { searchFlights, sortFlights, filterFlights, tagFlights } from "../services/flights/flightSearchService";

// ─── Skeleton Card ─────────────────────────────────────────────
function FlightSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 animate-pulse">
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-xl bg-gray-200 shrink-0" />
        <div className="flex-1">
          <div className="flex gap-8 mb-3">
            <div className="w-16 h-6 bg-gray-200 rounded" />
            <div className="flex-1 h-3 bg-gray-100 rounded-full mt-1.5" />
            <div className="w-16 h-6 bg-gray-200 rounded" />
          </div>
          <div className="w-32 h-3 bg-gray-100 rounded" />
        </div>
        <div className="w-28 shrink-0">
          <div className="w-full h-10 bg-gray-200 rounded-xl mb-2" />
          <div className="w-full h-10 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── Tag Chip ──────────────────────────────────────────────────
function TagChip({ tag }) {
  const MAP = {
    cheapest:   { label: "Cheapest",    cls: "bg-emerald-50 text-emerald-700 border-emerald-200", icon: <TrendingDown size={11}/> },
    fastest:    { label: "Fastest",     cls: "bg-blue-50 text-blue-700 border-blue-200",          icon: <Zap size={11}/> },
    best_value: { label: "Best Value",  cls: "bg-orange-50 text-orange-700 border-orange-200",    icon: <Zap size={11}/> },
  };
  const m = MAP[tag];
  if (!m) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${m.cls}`}>
      {m.icon}{m.label}
    </span>
  );
}

// ─── Flight Result Card ────────────────────────────────────────
function FlightCard({ flight, onSelect, cabinClass }) {
  const priceKey = cabinClass === "Business" ? "biz" : cabinClass === "Premium Economy" ? "prem" : "eco";
  const seatsKey = cabinClass === "Business" ? "bizSeats" : cabinClass === "Premium Economy" ? "premSeats" : "ecoSeats";
  const price = flight[priceKey];
  const seats = flight[seatsKey] || 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group">
      {/* Tags */}
      {flight.tags?.length > 0 && (
        <div className="flex gap-1.5 mb-3">
          {flight.tags.map(t => <TagChip key={t} tag={t}/>)}
        </div>
      )}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-3 md:gap-5">
        {/* Airline Logo */}
        <div className="flex items-center gap-3 md:w-36 shrink-0">
          <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl">
            {flight.logo}
          </div>
          <div>
            <p className="text-sm font-bold text-secondary leading-tight">{flight.airline}</p>
            <p className="text-[11px] text-gray-400">{flight.flightNumber}</p>
          </div>
        </div>

        {/* Route */}
        <div className="flex-1 flex items-center gap-2 md:gap-4">
          <div className="text-left">
            <p className="text-xl md:text-2xl font-extrabold text-secondary">{flight.dep}</p>
            <p className="text-xs font-bold text-gray-500">{flight.depCode}</p>
            <p className="text-[10px] text-gray-400 hidden md:block truncate max-w-[110px]">{flight.depTerminal || flight.depFull}</p>
          </div>
          <div className="flex-1 flex flex-col items-center px-1 md:px-3">
            <p className="text-[11px] text-gray-400 font-medium">{flight.dur}</p>
            <div className="flex items-center w-full my-1">
              <div className="flex-1 h-px bg-gray-200"/>
              <Plane size={13} className="text-gray-400 mx-1.5 shrink-0"/>
              <div className="flex-1 h-px bg-gray-200"/>
            </div>
            <p className={`text-[11px] font-semibold ${flight.stopCount === 0 ? "text-emerald-500" : "text-amber-500"}`}>
              {flight.stops}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl md:text-2xl font-extrabold text-secondary">{flight.arr}</p>
            <p className="text-xs font-bold text-gray-500">{flight.arrCode}</p>
            <p className="text-[10px] text-gray-400 hidden md:block truncate max-w-[110px]">{flight.arrTerminal || flight.arrFull}</p>
          </div>
        </div>

        {/* Amenities (desktop) */}
        <div className="hidden md:flex flex-col gap-1 text-xs text-gray-500 w-28 shrink-0">
          <span className="flex items-center gap-1"><Luggage size={12}/>{flight.baggage}</span>
          <span className="flex items-center gap-1">🍽 {flight.meal}</span>
          <span className="flex items-center gap-1">🔄 {flight.refund}</span>
        </div>

        {/* Price & Book */}
        <div className="w-full md:w-auto md:min-w-[130px] shrink-0">
          {price ? (
            <button
              onClick={() => onSelect(flight, cabinClass)}
              className="w-full md:w-auto flex flex-col items-center md:items-end gap-0.5 p-3 rounded-xl border border-gray-200 hover:border-primary hover:bg-primary/5 group-hover:border-primary transition-all cursor-pointer"
            >
              <p className="text-[10px] text-gray-400">{cabinClass}</p>
              <p className="text-lg md:text-xl font-extrabold text-primary">₹{price.toLocaleString("en-IN")}</p>
              <p className={`text-[10px] font-semibold ${seats <= 5 ? "text-rose-500" : "text-emerald-600"}`}>
                {seats <= 5 ? `Only ${seats} left!` : `${seats} seats`}
              </p>
              <span className="mt-1 px-3 py-1 bg-primary text-white text-xs font-bold rounded-lg">
                Book →
              </span>
            </button>
          ) : (
            <div className="p-3 rounded-xl border border-gray-100 text-center">
              <p className="text-xs text-gray-400">N/A</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Desktop Filter Panel ──────────────────────────────────────
function FilterPanel({ flights, filters, setFilters, cabinClass }) {
  const airlines = [...new Set(flights.map(f => f.airline))];
  const priceKey = cabinClass === "Business" ? "biz" : cabinClass === "Premium Economy" ? "prem" : "eco";
  const prices = flights.map(f => f[priceKey] || 0).filter(p => p > 0);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);

  const toggleStop = (v) => {
    setFilters(f => ({
      ...f,
      stops: f.stops.includes(v) ? f.stops.filter(s => s !== v) : [...f.stops, v],
    }));
  };
  const toggleAirline = (a) => {
    setFilters(f => ({
      ...f,
      airlines: f.airlines.includes(a) ? f.airlines.filter(x => x !== a) : [...f.airlines, a],
    }));
  };

  return (
    <div className="w-[240px] shrink-0 bg-white rounded-2xl border border-gray-100 p-4 self-start sticky top-24">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-secondary">Filters</h3>
        <button onClick={() => setFilters({ stops: [], airlines: [], priceRange: null })} className="text-[11px] font-semibold text-primary hover:underline">Clear All</button>
      </div>

      <div className="mb-5">
        <h4 className="text-xs font-bold text-secondary mb-2.5">STOPS</h4>
        {[["nonstop","Non-stop"],["1stop","1 Stop"],["2plus","2+ Stops"]].map(([v,l]) => (
          <label key={v} className="flex items-center gap-2 py-1.5 cursor-pointer group">
            <input type="checkbox" checked={filters.stops.includes(v)} onChange={() => toggleStop(v)} className="w-4 h-4 accent-primary rounded"/>
            <span className="text-sm text-gray-600 flex-1 group-hover:text-secondary transition-colors">{l}</span>
          </label>
        ))}
      </div>

      <div className="mb-5">
        <h4 className="text-xs font-bold text-secondary mb-2.5">PRICE RANGE</h4>
        <input type="range" min={minP} max={maxP} value={filters.priceRange?.[1] ?? maxP}
          onChange={e => setFilters(f => ({ ...f, priceRange: [minP, +e.target.value] }))}
          className="w-full accent-primary"/>
        <div className="flex justify-between text-[11px] text-gray-400 mt-1">
          <span>₹{minP.toLocaleString("en-IN")}</span>
          <span>₹{(filters.priceRange?.[1] ?? maxP).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-bold text-secondary mb-2.5">AIRLINES</h4>
        {airlines.map(a => (
          <label key={a} className="flex items-center gap-2 py-1.5 cursor-pointer group">
            <input type="checkbox" checked={filters.airlines.includes(a)} onChange={() => toggleAirline(a)} className="w-4 h-4 accent-primary rounded"/>
            <span className="text-sm text-gray-600 flex-1 group-hover:text-secondary transition-colors">{a}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────
export default function FlightResults() {
  const nav = useNavigate();
  const { state } = useLocation();
  const sp = state?.searchParams || {
    from: "DEL", to: "BOM", date: new Date().toISOString().split("T")[0],
    adults: 1, children: 0, infants: 0, cabinClass: "Economy",
    fromObj: { iata:"DEL", city:"New Delhi" }, toObj: { iata:"BOM", city:"Mumbai" }
  };

  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [allFlights, setAllFlights] = useState([]);
  const [usedFallback, setUsedFallback] = useState(false);
  const [sortBy, setSortBy]         = useState("price_asc");
  const [showSort, setShowSort]     = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters]       = useState({ stops: [], airlines: [], priceRange: null });

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const result = await searchFlights(sp);
      setAllFlights(tagFlights(result.flights));
      setUsedFallback(result.usedFallback);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const displayed = useMemo(() => {
    const priceKey = sp.cabinClass === "Business" ? "biz" : sp.cabinClass === "Premium Economy" ? "prem" : "eco";
    const prices = allFlights.map(f => f[priceKey] || 0).filter(p => p > 0);
    const maxP = prices.length ? Math.max(...prices) : Infinity;
    const filtered = filterFlights(allFlights, {
      ...filters,
      priceRange: filters.priceRange ?? [0, maxP],
      cabinClass: sp.cabinClass,
    });
    return sortFlights(filtered, sortBy, sp.cabinClass);
  }, [allFlights, filters, sortBy, sp.cabinClass]);

  const onSelect = (flight, cls) => {
    nav("/flight/passenger-details", { state: { flight, selectedClass: cls, searchParams: sp } });
  };

  const SORT_OPTS = [
    { v: "price_asc",  l: "Price: Low to High" },
    { v: "price_desc", l: "Price: High to Low" },
    { v: "duration",   l: "Duration" },
    { v: "departure",  l: "Departure Time" },
    { v: "arrival",    l: "Arrival Time" },
  ];
  const currentSort = SORT_OPTS.find(o => o.v === sortBy)?.l || "Sort";

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      {/* Search banner */}
      <div className="bg-[#1A2E5A] px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex items-center gap-3 flex-1">
            <button onClick={() => nav("/")} className="text-white/60 hover:text-white transition-colors shrink-0">
              <ArrowLeft size={20}/>
            </button>
            <div className="flex items-center gap-2 flex-1">
              <div className="bg-white/10 rounded-xl px-4 py-2.5 flex-1">
                <p className="text-[10px] text-white/50">FROM</p>
                <p className="text-white font-bold">{sp.from} <span className="text-white/60 text-xs font-normal">· {sp.fromObj?.city}</span></p>
              </div>
              <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                <Plane size={14} className="text-white"/>
              </div>
              <div className="bg-white/10 rounded-xl px-4 py-2.5 flex-1">
                <p className="text-[10px] text-white/50">TO</p>
                <p className="text-white font-bold">{sp.to} <span className="text-white/60 text-xs font-normal">· {sp.toObj?.city}</span></p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-white/70">
            <span>📅 {sp.date ? new Date(sp.date).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}) : ""}</span>
            <span>·</span>
            <span>👤 {sp.adults + (sp.children||0)} Pax</span>
            <span>·</span>
            <span>💺 {sp.cabinClass}</span>
            <button onClick={() => nav("/")} className="ml-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white font-semibold transition-colors">Edit</button>
          </div>
        </div>
      </div>

      {/* Live/fallback banner */}
      {!loading && usedFallback && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-amber-700">
            <AlertCircle size={14}/>
            <span>Showing estimated results — live flight prices may vary. <button onClick={load} className="font-bold underline">Retry live search</button></span>
          </div>
        </div>
      )}

      {/* Mobile filter bar */}
      <div className="md:hidden px-4 py-3 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
          <button onClick={() => setShowFilter(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-white rounded-xl border border-gray-200 shadow-sm shrink-0">
            <SlidersHorizontal size={14} className="text-primary"/>
            <span className="text-sm font-medium text-gray-700">Filters</span>
            {(filters.stops.length + filters.airlines.length) > 0 && (
              <span className="bg-primary text-white text-[10px] font-bold rounded-full w-[18px] h-[18px] flex items-center justify-center">
                {filters.stops.length + filters.airlines.length}
              </span>
            )}
          </button>
          {SORT_OPTS.slice(0,4).map(o => (
            <button key={o.v} onClick={() => setSortBy(o.v)}
              className={`px-3.5 py-2 rounded-xl border text-sm font-medium shrink-0 transition-all ${sortBy===o.v ? "border-primary text-primary bg-primary/5" : "border-gray-200 text-gray-700 bg-white shadow-sm"}`}>
              {o.l.split(":")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 flex gap-5">
        {/* Desktop filter */}
        {!loading && allFlights.length > 0 && (
          <div className="hidden md:block">
            <FilterPanel flights={allFlights} filters={filters} setFilters={setFilters} cabinClass={sp.cabinClass}/>
          </div>
        )}

        {/* Results */}
        <div className="flex-1 min-w-0">
          {/* Desktop sort bar */}
          <div className="hidden md:flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? "Searching flights..." : <><span className="font-bold text-primary">{displayed.length}</span> flights found</>}
            </p>
            <div className="flex items-center gap-2 relative">
              <button onClick={() => setShowSort(!showSort)} className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm shadow-sm hover:border-primary/50 transition-colors">
                <ArrowUpDown size={14} className="text-gray-400"/>
                <span className="text-gray-500">Sort:</span>
                <span className="font-semibold text-secondary">{currentSort}</span>
                <ChevronDown size={13} className="text-gray-400"/>
              </button>
              {showSort && (
                <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                  {SORT_OPTS.map(o => (
                    <button key={o.v} onClick={() => { setSortBy(o.v); setShowSort(false); }}
                      className={`w-full text-left px-4 py-2.5 text-sm ${sortBy===o.v ? "text-primary font-semibold bg-primary/5" : "text-gray-700 hover:bg-gray-50"}`}>
                      {o.l}
                    </button>
                  ))}
                </div>
              )}
              <button onClick={load} className="p-2 rounded-xl border border-gray-200 bg-white hover:border-primary/50 transition-colors" title="Refresh">
                <RefreshCw size={15} className="text-gray-400"/>
              </button>
            </div>
          </div>

          {/* Cards */}
          <div className="space-y-3 pb-24 md:pb-6">
            {loading ? (
              Array.from({length:5}).map((_,i) => <FlightSkeleton key={i}/>)
            ) : error ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <AlertCircle size={40} className="text-red-400 mx-auto mb-3"/>
                <p className="font-bold text-secondary mb-1">Search Failed</p>
                <p className="text-sm text-gray-500 mb-4">{error}</p>
                <button onClick={load} className="px-5 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm">Try Again</button>
              </div>
            ) : displayed.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <Plane size={40} className="text-gray-300 mx-auto mb-3"/>
                <p className="font-bold text-secondary mb-1">No Flights Found</p>
                <p className="text-sm text-gray-500 mb-4">Try adjusting your filters or selecting a different date.</p>
                <button onClick={() => setFilters({stops:[],airlines:[],priceRange:null})} className="px-5 py-2.5 bg-primary text-white rounded-xl font-semibold text-sm">Clear Filters</button>
              </div>
            ) : (
              displayed.map(f => <FlightCard key={f.id} flight={f} onSelect={onSelect} cabinClass={sp.cabinClass}/>)
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom: sort */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 py-3 flex items-center gap-3">
        <div className="flex-1">
          <p className="text-xs text-gray-400">Sort by</p>
          <p className="text-sm font-semibold text-secondary">{currentSort}</p>
        </div>
        {!loading && <p className="text-sm font-bold"><span className="text-primary">{displayed.length}</span> flights</p>}
      </div>

      {/* Mobile filter drawer */}
      {showFilter && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowFilter(false)}/>
          <div className="w-72 bg-white h-full overflow-y-auto p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-secondary">Filters</h3>
              <button onClick={() => setShowFilter(false)}><X size={20} className="text-gray-400"/></button>
            </div>
            <FilterPanel flights={allFlights} filters={filters} setFilters={setFilters} cabinClass={sp.cabinClass}/>
            <button onClick={() => setShowFilter(false)} className="mt-4 w-full py-3 bg-primary text-white rounded-xl font-bold">Apply Filters</button>
          </div>
        </div>
      )}
    </div>
  );
}
