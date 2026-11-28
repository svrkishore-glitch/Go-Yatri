import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bus, TrainFront, Plane, ArrowRightLeft, Search,
  Users, ChevronDown, MapPin,
} from "lucide-react";
import toast from "react-hot-toast";
import { searchAirports, getPopularAirports } from "../../services/flights/airportService";
import { searchStations, getPopularStations } from "../../services/trains/stationService";
import { getBusSearchCities } from "../../services/tripService";

// ─── Bus/Train city dataset ───────────────────────
const BUS_CITIES = [
  { name: "Bangalore", code: "BLR", desc: "Majestic / Shivajinagar" },
  { name: "Chennai",   code: "MAA", desc: "CMBT / Koyambedu" },
  { name: "Hyderabad", code: "HYD", desc: "MGBS / Hitech City" },
  { name: "Mumbai",    code: "BOM", desc: "Dadar / Borivali" },
  { name: "Delhi",     code: "DEL", desc: "ISBT Kashmere Gate" },
  { name: "Pune",      code: "PNQ", desc: "Swargate / Shivajinagar" },
  { name: "Kolkata",   code: "CCU", desc: "Esplanade" },
  { name: "Ahmedabad", code: "AMD", desc: "Geeta Mandir" },
];

const tabs = [
  { id: "bus",    label: "Bus",    icon: Bus },
  { id: "train",  label: "Train",  icon: TrainFront },
  { id: "flight", label: "Flight", icon: Plane },
];

// ─── Debounce hook ─────────────────────────────────
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

// ─── Airport autocomplete dropdown ─────────────────
function AirportDropdown({ results, onSelect, loading, query }) {
  if (!results && !loading) return null;
  return (
    <div className="absolute left-0 right-0 z-50 mt-1 overflow-y-auto bg-white border border-gray-100 shadow-2xl top-full rounded-2xl max-h-72">
      {loading ? (
        <div className="flex items-center gap-2 px-4 py-5 text-sm text-gray-500">
          <div className="w-4 h-4 border-2 rounded-full border-primary border-t-transparent animate-spin" />
          Searching airports...
        </div>
      ) : results.length === 0 ? (
        <div className="px-4 py-5 text-sm text-gray-400">No airports found for "{query}"</div>
      ) : (
        results.map((a) => (
          <button
            key={a.iata}
            onMouseDown={(e) => { e.preventDefault(); onSelect(a); }}
            className="flex items-center w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5 group"
          >
            <div className="flex items-center justify-center w-10 h-10 transition-colors rounded-xl bg-blue-50 group-hover:bg-primary/10 shrink-0">
              <Plane size={16} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{a.city}</p>
              <p className="text-xs text-gray-500 truncate">{a.name}</p>
            </div>
            <span className="px-2 py-1 text-sm font-extrabold rounded-lg text-primary shrink-0 bg-primary/10">
              {a.iata}
            </span>
          </button>
        ))
      )}
    </div>
  );
}

// ─── City dropdown (Bus) ─────────────────────
function CityDropdown({ cities, onSelect, query }) {
  const filtered = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      (c.code || "").toLowerCase().includes(query.toLowerCase())
  );
  if (filtered.length === 0) return null;
  return (
    <div className="absolute left-0 right-0 z-50 mt-1 overflow-y-auto bg-white border border-gray-100 shadow-2xl top-full rounded-2xl max-h-64">
      {filtered.map((c) => (
        <button
          key={`${c.code}-${c.name}`}
          onMouseDown={(e) => { e.preventDefault(); onSelect(c); }}
          className="flex items-center w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5 group"
        >
          <div className="flex items-center justify-center w-8 h-8 transition-colors rounded-lg bg-orange-50 group-hover:bg-primary/10 shrink-0">
            <MapPin size={14} className="text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">{c.name}</p>
            <p className="text-xs text-gray-500">{c.desc}</p>
          </div>
          <span className="text-xs font-bold text-gray-400">{c.code}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Station dropdown (Train) ─────────────────────
function StationDropdown({ results, onSelect, query }) {
  if (!results) return null;
  return (
    <div className="absolute left-0 right-0 z-50 mt-1 overflow-y-auto bg-white border border-gray-100 shadow-2xl top-full rounded-2xl max-h-72">
      {results.length === 0 ? (
        <div className="px-4 py-5 text-sm text-gray-400">No stations found for "{query}"</div>
      ) : (
        results.map((s) => (
          <button
            key={s.code}
            onMouseDown={(e) => { e.preventDefault(); onSelect(s); }}
            className="flex items-center w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5 group"
          >
            <div className="flex items-center justify-center w-10 h-10 transition-colors rounded-xl bg-blue-50 group-hover:bg-primary/10 shrink-0">
              <TrainFront size={16} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{s.name}</p>
              <p className="text-xs text-gray-500 truncate">{s.city}, {s.state}</p>
            </div>
            <span className="px-2 py-1 text-sm font-extrabold rounded-lg text-primary shrink-0 bg-primary/10">
              {s.code}
            </span>
          </button>
        ))
      )}
    </div>
  );
}




// ─── Main SearchCard ──────────────────────────────
export default function SearchCard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("bus");
  const [tripType, setTripType] = useState("one-way"); // one-way | round

  // Bus state
  const [from, setFrom]         = useState(BUS_CITIES[4]);
  const [to,   setTo]           = useState(BUS_CITIES[0]);
  const [fromSearch, setFromSearch] = useState(BUS_CITIES[4].name);
  const [toSearch,   setToSearch]   = useState(BUS_CITIES[0].name);
  const [showFromDD, setShowFromDD] = useState(false);
  const [showToDD,   setShowToDD]   = useState(false);
  const [busCities, setBusCities] = useState(BUS_CITIES);

  // Train state
  const [trainFrom, setTrainFrom]         = useState({ code: "NDLS", name: "New Delhi", city: "New Delhi" });
  const [trainTo,   setTrainTo]           = useState({ code: "CSMT", name: "Chhatrapati Shivaji Maharaj Terminus", city: "Mumbai" });
  const [trainFromQ, setTrainFromQ]       = useState("New Delhi");
  const [trainToQ,   setTrainToQ]         = useState("Mumbai");
  const [trainFromResults, setTrainFromResults] = useState(null);
  const [trainToResults,   setTrainToResults]   = useState(null);
  const [showTrainFromDD, setShowTrainFromDD] = useState(false);
  const [showTrainToDD,   setShowTrainToDD]   = useState(false);


  // Flight state
  const [flightFrom, setFlightFrom]         = useState({ iata: "DEL", name: "Indira Gandhi International Airport", city: "New Delhi" });
  const [flightTo,   setFlightTo]           = useState({ iata: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai" });
  const [flightFromQ, setFlightFromQ]       = useState("New Delhi");
  const [flightToQ,   setFlightToQ]         = useState("Mumbai");
  const [flightFromResults, setFlightFromResults] = useState(null);
  const [flightToResults,   setFlightToResults]   = useState(null);
  const [showFlightFromDD, setShowFlightFromDD] = useState(false);
  const [showFlightToDD,   setShowFlightToDD]   = useState(false);
  const [flightSearchLoading, setFlightSearchLoading] = useState(false);


  const [date,       setDate]       = useState(() => new Date().toISOString().split("T")[0]);
  const [returnDate, setReturnDate] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    let isMounted = true;

    async function loadBusCities() {
      const dynamicCities = await getBusSearchCities();
      if (!isMounted || dynamicCities.length === 0) return;

      const merged = new Map();
      [...dynamicCities, ...BUS_CITIES].forEach((city) => {
        const key = city.name.trim().toLowerCase();
        if (!merged.has(key)) merged.set(key, city);
      });

      setBusCities(Array.from(merged.values()));
    }

    loadBusCities();
    return () => {
      isMounted = false;
    };
  }, []);

  // Debounced flight queries
  const debouncedFromQ = useDebounce(flightFromQ, 300);
  const debouncedToQ   = useDebounce(flightToQ,   300);

  useEffect(() => {
    if (showFlightFromDD && debouncedFromQ.length >= 2) {
      setFlightSearchLoading(true);
      const results = searchAirports(debouncedFromQ);
      setFlightFromResults(results);
      setFlightSearchLoading(false);
    }
  }, [debouncedFromQ, showFlightFromDD]);

  useEffect(() => {
    if (showFlightToDD && debouncedToQ.length >= 2) {
      setFlightSearchLoading(true);
      const results = searchAirports(debouncedToQ);
      setFlightToResults(results);
      setFlightSearchLoading(false);
    }
  }, [debouncedToQ, showFlightToDD]);

  // Debounced train queries
  const debouncedTrainFromQ = useDebounce(trainFromQ, 300);
  const debouncedTrainToQ   = useDebounce(trainToQ,   300);

  useEffect(() => {
    if (showTrainFromDD && debouncedTrainFromQ.length >= 2) {
      setTrainFromResults(searchStations(debouncedTrainFromQ));
    }
  }, [debouncedTrainFromQ, showTrainFromDD]);

  useEffect(() => {
    if (showTrainToDD && debouncedTrainToQ.length >= 2) {
      setTrainToResults(searchStations(debouncedTrainToQ));
    }
  }, [debouncedTrainToQ, showTrainToDD]);

  // Swap (train)
  const handleTrainSwap = () => {
    const tf = trainFrom, tq = trainFromQ;
    setTrainFrom(trainTo);  setTrainFromQ(trainToQ);
    setTrainTo(tf);         setTrainToQ(tq);
  };

  // Swap (flight)
  const handleFlightSwap = () => {
    const tf = flightFrom, tq = flightFromQ;
    setFlightFrom(flightTo);  setFlightFromQ(flightToQ);
    setFlightTo(tf);           setFlightToQ(tq);
  };

  // Swap (bus/train)
  const handleSwap = () => {
    const tf = from, tq = fromSearch;
    setFrom(to);        setFromSearch(toSearch);
    setTo(tf);          setToSearch(tq);
  };

  const resolveBusCity = (selectedCity, query) => {
    const cleanQuery = query.trim().toLowerCase();
    if (selectedCity?.name?.toLowerCase() === cleanQuery) return selectedCity;
    return busCities.find(
      (city) =>
        city.name.toLowerCase() === cleanQuery ||
        (city.code || "").toLowerCase() === cleanQuery
    );
  };

  const handleSearch = () => {
    if (activeTab === "flight") {
      if (!flightFrom?.iata || !flightTo?.iata) {
        toast.error("Please select valid airports."); return;
      }
      if (flightFrom.iata === flightTo.iata) {
        toast.error("Origin and destination airports cannot be the same!"); return;
      }
      navigate("/flight/search", {
        state: {
          searchParams: {
            from: flightFrom.iata,
            to: flightTo.iata,
            fromObj: flightFrom,
            toObj: flightTo,
            date,
            returnDate: tripType === "round" ? returnDate : null,
            tripType,
          },
        },
      });
    } else if (activeTab === "train") {
      if (!trainFrom?.code || !trainTo?.code) {
        toast.error("Please select valid stations."); return;
      }
      if (trainFrom.code === trainTo.code) {
        toast.error("Origin and Destination cannot be the same!"); return;
      }
      navigate("/train/search", {
        state: {
          searchParams: {
            from: trainFrom.code,
            to: trainTo.code,
            fromObj: trainFrom,
            toObj: trainTo,
            date,
           
          },
        },
      });
    } else {
      const resolvedFrom = resolveBusCity(from, fromSearch);
      const resolvedTo = resolveBusCity(to, toSearch);

      if (!resolvedFrom?.name || !resolvedTo?.name) {
        toast.error("Please select valid bus cities from the list.");
        return;
      }
      if (resolvedFrom.name === resolvedTo.name) {
        toast.error("Origin and Destination cannot be the same!");
        return;
      }

      const searchParams = new URLSearchParams({
        from: resolvedFrom.name,
        to: resolvedTo.name,
        date,
    
      });

      navigate("/bus", {
        search: `?${searchParams.toString()}`,
        state: {
          route: {
            from: resolvedFrom.name,
            fromFull: resolvedFrom.desc,
            to: resolvedTo.name,
            toFull: resolvedTo.desc,
            date,
          },
        },
      });
    }
  };

  const isFlight = activeTab === "flight";

  return (
    <div className="relative z-20 max-w-5xl px-4 mx-auto mb-12 -mt-20 md:px-6 md:-mt-16">
      <div className="overflow-visible bg-white border border-gray-100 shadow-xl rounded-2xl shadow-gray-200/60">

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold transition-all relative ${
                  isActive ? "text-primary" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-primary to-primary-light rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5 md:p-7">

          {/* Flight trip type toggle */}
          {isFlight && (
            <div className="flex items-center gap-2 mb-4">
              {["one-way", "round"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTripType(t)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    tripType === t
                      ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                      : "border-gray-200 text-gray-500 hover:border-primary/40"
                  }`}
                >
                  {t === "one-way" ? "One Way" : "Round Trip"}
                </button>
              ))}
            </div>
          )}

          {/* ─── FLIGHT SEARCH FORM ─── */}
          {isFlight ? (
            <div className="flex flex-col gap-3 md:flex-row">
              {/* From airport */}
              <div className="relative flex-1">
                <div
                  className="p-3 transition-all bg-white border border-gray-200 cursor-pointer rounded-xl hover:border-primary/50"
                  onClick={() => { setShowFlightFromDD(true); setFlightFromResults(getPopularAirports()); }}
                >
                  <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">FROM</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-secondary">{flightFrom?.iata || "—"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 truncate">{flightFrom?.city || "Select City"}</p>
                      <p className="text-[11px] text-gray-400 truncate">{flightFrom?.name || "Airport"}</p>
                    </div>
                  </div>
                  {showFlightFromDD && (
                    <input
                      autoFocus
                      value={flightFromQ}
                      onChange={(e) => setFlightFromQ(e.target.value)}
                      placeholder="Search city or airport..."
                      className="w-full px-3 py-2 mt-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                      onBlur={() => setTimeout(() => setShowFlightFromDD(false), 150)}
                    />
                  )}
                </div>
                {showFlightFromDD && (
                  <AirportDropdown
                    results={flightFromResults}
                    loading={flightSearchLoading}
                    query={flightFromQ}
                    onSelect={(a) => {
                      setFlightFrom(a);
                      setFlightFromQ(a.city);
                      setFlightFromResults(null);
                      setShowFlightFromDD(false);
                    }}
                  />
                )}
              </div>

              {/* Swap button */}
              <div className="items-center hidden md:flex">
                <button
                  onClick={handleFlightSwap}
                  className="flex items-center justify-center w-10 h-10 transition-all duration-300 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-primary hover:text-white hover:border-primary hover:rotate-180 group"
                >
                  <ArrowRightLeft size={16} className="text-gray-400 group-hover:text-white" />
                </button>
              </div>
              <div className="flex justify-center md:hidden">
                <button onClick={handleFlightSwap} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary border border-primary/30 rounded-full hover:bg-primary/5 transition-all">
                  <ArrowRightLeft size={12} /> Swap
                </button>
              </div>

              {/* To airport */}
              <div className="relative flex-1">
                <div
                  className="p-3 transition-all bg-white border border-gray-200 cursor-pointer rounded-xl hover:border-primary/50"
                  onClick={() => { setShowFlightToDD(true); setFlightToResults(getPopularAirports()); }}
                >
                  <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">TO</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-secondary">{flightTo?.iata || "—"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 truncate">{flightTo?.city || "Select City"}</p>
                      <p className="text-[11px] text-gray-400 truncate">{flightTo?.name || "Airport"}</p>
                    </div>
                  </div>
                  {showFlightToDD && (
                    <input
                      autoFocus
                      value={flightToQ}
                      onChange={(e) => setFlightToQ(e.target.value)}
                      placeholder="Search city or airport..."
                      className="w-full px-3 py-2 mt-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                      onBlur={() => setTimeout(() => setShowFlightToDD(false), 150)}
                    />
                  )}
                </div>
                {showFlightToDD && (
                  <AirportDropdown
                    results={flightToResults}
                    loading={flightSearchLoading}
                    query={flightToQ}
                    onSelect={(a) => {
                      setFlightTo(a);
                      setFlightToQ(a.city);
                      setFlightToResults(null);
                      setShowFlightToDD(false);
                    }}
                  />
                )}
              </div>

              {/* Date(s) */}
              <div className="flex gap-2">
                <div className="border border-gray-200 rounded-xl p-3 bg-white hover:border-primary/50 transition-all cursor-pointer min-w-[130px]">
                  <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">DEPARTURE</p>
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none cursor-pointer"
                  />
                </div>
                {tripType === "round" && (
                  <div className="border border-gray-200 rounded-xl p-3 bg-white hover:border-primary/50 transition-all cursor-pointer min-w-[130px]">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">RETURN</p>
                    <input
                      type="date"
                      value={returnDate}
                      min={date || today}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none cursor-pointer"
                    />
                  </div>
                )}
              </div>

            

              
            </div>
          ) : activeTab === "train" ? (
            /* ─── TRAIN SEARCH FORM ─── */
            <div className="flex flex-col gap-3 md:flex-row">
              {/* From Station */}
              <div className="relative flex-1">
                <div
                  className="p-3 transition-all bg-white border border-gray-200 cursor-pointer rounded-xl hover:border-primary/50"
                  onClick={() => { setShowTrainFromDD(true); setTrainFromResults(getPopularStations()); }}
                >
                  <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">FROM</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-secondary">{trainFrom?.code || "—"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 truncate">{trainFrom?.city || "Select Station"}</p>
                      <p className="text-[11px] text-gray-400 truncate">{trainFrom?.name || "Station Name"}</p>
                    </div>
                  </div>
                  {showTrainFromDD && (
                    <input
                      autoFocus
                      value={trainFromQ}
                      onChange={(e) => setTrainFromQ(e.target.value)}
                      placeholder="Search station or city..."
                      className="w-full px-3 py-2 mt-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                      onBlur={() => setTimeout(() => setShowTrainFromDD(false), 150)}
                    />
                  )}
                </div>
                {showTrainFromDD && (
                  <StationDropdown
                    results={trainFromResults}
                    query={trainFromQ}
                    onSelect={(s) => {
                      setTrainFrom(s);
                      setTrainFromQ(s.name);
                      setTrainFromResults(null);
                      setShowTrainFromDD(false);
                    }}
                  />
                )}
              </div>

              {/* Swap Button */}
              <div className="items-center hidden md:flex">
                <button
                  onClick={handleTrainSwap}
                  className="flex items-center justify-center w-10 h-10 transition-all duration-300 bg-white border border-gray-200 rounded-full shadow-sm hover:bg-primary hover:text-white hover:border-primary hover:rotate-180 group"
                >
                  <ArrowRightLeft size={16} className="text-gray-400 group-hover:text-white" />
                </button>
              </div>
              <div className="flex justify-center md:hidden">
                <button onClick={handleTrainSwap} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-primary border border-primary/30 rounded-full hover:bg-primary/5 transition-all">
                  <ArrowRightLeft size={12} /> Swap
                </button>
              </div>

              {/* To Station */}
              <div className="relative flex-1">
                <div
                  className="p-3 transition-all bg-white border border-gray-200 cursor-pointer rounded-xl hover:border-primary/50"
                  onClick={() => { setShowTrainToDD(true); setTrainToResults(getPopularStations()); }}
                >
                  <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">TO</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-extrabold text-secondary">{trainTo?.code || "—"}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-700 truncate">{trainTo?.city || "Select Station"}</p>
                      <p className="text-[11px] text-gray-400 truncate">{trainTo?.name || "Station Name"}</p>
                    </div>
                  </div>
                  {showTrainToDD && (
                    <input
                      autoFocus
                      value={trainToQ}
                      onChange={(e) => setTrainToQ(e.target.value)}
                      placeholder="Search station or city..."
                      className="w-full px-3 py-2 mt-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-primary"
                      onBlur={() => setTimeout(() => setShowTrainToDD(false), 150)}
                    />
                  )}
                </div>
                {showTrainToDD && (
                  <StationDropdown
                    results={trainToResults}
                    query={trainToQ}
                    onSelect={(s) => {
                      setTrainTo(s);
                      setTrainToQ(s.name);
                      setTrainToResults(null);
                      setShowTrainToDD(false);
                    }}
                  />
                )}
              </div>

              {/* Date */}
              <div className="border border-gray-200 rounded-xl p-3 bg-white hover:border-primary/50 transition-all cursor-pointer min-w-[130px]">
                <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">DATE OF JOURNEY</p>
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none cursor-pointer"
                />
              </div>

             
            </div>
          ) : (
            /* ─── BUS FORM ─── */
            <div className="grid grid-cols-1 md:grid-cols-[1.8fr_1fr] gap-3 items-center bg-white border border-gray-200 rounded-2xl p-2 relative shadow-[0_2px_15px_rgba(0,0,0,0.04)]">
              <div className="relative flex flex-col md:flex-row">
                {/* From */}
                <div className="relative flex-1">
                  <div className="px-4 py-3">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">FROM</p>
                    <input
                      value={fromSearch}
                      onChange={(e) => { setFromSearch(e.target.value); setShowFromDD(true); }}
                      onFocus={() => setShowFromDD(true)}
                      onBlur={() => setTimeout(() => setShowFromDD(false), 150)}
                      placeholder="Origin city"
                      className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none"
                    />
                    <p className="text-[11px] text-gray-400 truncate">{from?.desc || ""}</p>
                  </div>
                  {showFromDD && (
                    <CityDropdown cities={busCities} query={fromSearch} onSelect={(c) => { setFrom(c); setFromSearch(c.name); setShowFromDD(false); }} />
                  )}
                </div>
                {/* Swap */}
                <div
                  onClick={handleSwap}
                  className="absolute z-20 flex items-center justify-center transition-all duration-300 -translate-x-1/2 -translate-y-1/2 bg-white border border-gray-200 rounded-full shadow-md cursor-pointer left-1/2 top-1/2 w-9 h-9 text-primary hover:bg-primary hover:text-white hover:rotate-180"
                >
                  <ArrowRightLeft size={14} className="rotate-90 md:rotate-0" />
                </div>
                {/* To */}
                <div className="relative flex-1">
                  <div className="px-4 py-3">
                    <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">TO</p>
                    <input
                      value={toSearch}
                      onChange={(e) => { setToSearch(e.target.value); setShowToDD(true); }}
                      onFocus={() => setShowToDD(true)}
                      onBlur={() => setTimeout(() => setShowToDD(false), 150)}
                      placeholder="Destination city"
                      className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none"
                    />
                    <p className="text-[11px] text-gray-400 truncate">{to?.desc || ""}</p>
                  </div>
                  {showToDD && (
                    <CityDropdown cities={busCities} query={toSearch} onSelect={(c) => { setTo(c); setToSearch(c.name); setShowToDD(false); }} />
                  )}
                </div>
              </div>
              {/* Date */}
              <div className="px-4 py-3">
                <p className="text-[10px] text-gray-400 font-semibold uppercase mb-1">DATE OF JOURNEY</p>
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm font-semibold text-gray-800 bg-transparent border-none outline-none cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Search Button */}
          <div className="flex justify-center mt-5">
            <button
              onClick={handleSearch}
              className="px-12 py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white text-base font-bold rounded-xl shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center gap-2"
            >
              <Search size={20} strokeWidth={3} />
              {activeTab === "bus" ? "Search Buses" : activeTab === "train" ? "Search Trains" : "Search Flights"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
