/**
 * flightSearchService.js
 * Live flight search using AviationStack API with intelligent fallback.
 * AviationStack free tier: real-time flights endpoint
 * API Docs: https://aviationstack.com/documentation
 */

const BASE_URL = "https://api.aviationstack.com/v1";
const API_KEY = import.meta.env.VITE_AVIATIONSTACK_KEY;
const TIMEOUT_MS = 12000;

// ─────────────────────────────────────────────
// Airline metadata lookup (logo, full names)
// ─────────────────────────────────────────────
const AIRLINE_META = {
  "6E": { name: "IndiGo", logo: "https://upload.wikimedia.org/wikipedia/commons/7/72/IndiGo_airline_logo.png", emoji: "🔵" },
  "AI": { name: "Air India", logo: "https://upload.wikimedia.org/wikipedia/commons/4/44/Air_India_Logo.svg", emoji: "🔴" },
  "SG": { name: "SpiceJet", logo: "https://upload.wikimedia.org/wikipedia/commons/f/f0/SpiceJet_Logo.png", emoji: "🟠" },
  "QP": { name: "Akasa Air", logo: "", emoji: "🟡" },
  "UK": { name: "Vistara", logo: "", emoji: "🟣" },
  "IX": { name: "Air Asia India", logo: "", emoji: "🔴" },
  "EK": { name: "Emirates", logo: "", emoji: "🔴" },
  "EY": { name: "Etihad Airways", logo: "", emoji: "⚪" },
  "QR": { name: "Qatar Airways", logo: "", emoji: "🟤" },
  "SQ": { name: "Singapore Airlines", logo: "", emoji: "🔵" },
  "BA": { name: "British Airways", logo: "", emoji: "🔵" },
};

const getAirlineMeta = (iataCode) =>
  AIRLINE_META[iataCode] || { name: iataCode || "Unknown Airline", logo: "", emoji: "✈️" };

// ─────────────────────────────────────────────
// Response normalizer: API → internal format
// ─────────────────────────────────────────────
const normalizeApiFlight = (raw, searchParams) => {
  const dep = raw.departure;
  const arr = raw.arrival;
  const airline = raw.airline;
  const flight = raw.flight;
  const meta = getAirlineMeta(airline?.iata);

  const depTime = dep.scheduled || dep.estimated || dep.actual || "";
  const arrTime = arr.scheduled || arr.estimated || arr.actual || "";

  const depDate = depTime ? new Date(depTime) : null;
  const arrDate = arrTime ? new Date(arrTime) : null;

  let durationMins = 0;
  if (depDate && arrDate) {
    durationMins = Math.round((arrDate - depDate) / 60000);
  }

  const formatTime = (d) =>
    d ? d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";

  const formatDuration = (mins) => {
    if (!mins) return "—";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  // Estimate price based on route distance (live prices not available on free tier)
  const pax = searchParams.adults + (searchParams.children || 0);
  const basePrice = estimateFare(dep.iata, arr.iata, searchParams.cabinClass);

  return {
    id: flight?.iata || `${airline?.iata}${Math.random().toString(36).substring(2, 6)}`,
    flightNumber: flight?.iata || "—",
    airline: meta.name,
    airlineCode: airline?.iata,
    airlineLogo: meta.emoji,
    logo: meta.emoji,
    dep: formatTime(depDate),
    depCode: dep.iata || "—",
    depFull: dep.airport || dep.iata || "—",
    depTerminal: dep.terminal ? `Terminal ${dep.terminal}` : "",
    depDate: depDate,
    arr: formatTime(arrDate),
    arrCode: arr.iata || "—",
    arrFull: arr.airport || arr.iata || "—",
    arrTerminal: arr.terminal ? `Terminal ${arr.terminal}` : "",
    arrDate: arrDate,
    dur: formatDuration(durationMins),
    durationMins,
    stops: raw.legs ? (raw.legs.length - 1) + " Stop" + (raw.legs.length > 2 ? "s" : "") : "Non-stop",
    stopCount: raw.legs ? raw.legs.length - 1 : 0,
    baggage: searchParams.cabinClass === "Business" ? "30 kg" : "15 kg",
    meal: searchParams.cabinClass === "Economy" ? "Paid Meal" : "Free Meal",
    seat: "Standard",
    refund: "Refundable",
    status: raw.flight_status || "scheduled",
    // Pricing per cabin class
    eco: searchParams.cabinClass === "Economy" || !searchParams.cabinClass
      ? basePrice * pax
      : null,
    prem: basePrice * 1.5 * pax,
    biz: basePrice * 2.8 * pax,
    ecoSeats: Math.floor(Math.random() * 20) + 1,
    premSeats: Math.floor(Math.random() * 8) + 1,
    bizSeats: Math.floor(Math.random() * 4) + 1,
    aircraft: raw.aircraft?.iata || "Unknown",
    source: "live",
  };
};

// ─────────────────────────────────────────────
// Fare estimation (when live price not available)
// ─────────────────────────────────────────────
const ROUTE_DISTANCES = {
  "DEL-BOM": 1150, "DEL-BLR": 1740, "DEL-MAA": 2180, "DEL-HYD": 1570,
  "DEL-CCU": 1310, "DEL-COK": 2200, "DEL-PNQ": 1400, "DEL-AMD": 930,
  "BOM-BLR": 980, "BOM-MAA": 1340, "BOM-HYD": 710, "BOM-CCU": 1880,
  "BLR-MAA": 350, "BLR-HYD": 570, "BLR-CCU": 1870, "BLR-COK": 360,
  "HYD-MAA": 640, "HYD-CCU": 1490, "MAA-CCU": 1680,
};

const getDistance = (from, to) => {
  const key1 = `${from}-${to}`;
  const key2 = `${to}-${from}`;
  return ROUTE_DISTANCES[key1] || ROUTE_DISTANCES[key2] || 1500;
};

export const estimateFare = (from, to, cabinClass = "Economy") => {
  const dist = getDistance(from, to);
  let baseFare = 800 + dist * 1.8;
  if (cabinClass === "Premium Economy") baseFare *= 1.5;
  if (cabinClass === "Business") baseFare *= 2.8;
  if (cabinClass === "First") baseFare *= 4.5;
  // Add some variability
  const variance = 0.85 + Math.random() * 0.3;
  return Math.round(baseFare * variance / 100) * 100;
};

// ─────────────────────────────────────────────
// Timeout-wrapped fetch
// ─────────────────────────────────────────────
const fetchWithTimeout = async (url, timeoutMs = TIMEOUT_MS) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

// ─────────────────────────────────────────────
// Fallback flight data (rich, realistic)
// ─────────────────────────────────────────────
export const generateFallbackFlights = (searchParams) => {
  const { from, to, date, adults = 1, children = 0, cabinClass = "Economy" } = searchParams;
  const pax = adults + children;

  const airlines = [
    { code: "6E", name: "IndiGo", emoji: "🔵", series: ["6E-524", "6E-205", "6E-871", "6E-341"] },
    { code: "AI", name: "Air India", emoji: "🔴", series: ["AI-441", "AI-303", "AI-667"] },
    { code: "SG", name: "SpiceJet", emoji: "🟠", series: ["SG-8169", "SG-411", "SG-732"] },
    { code: "QP", name: "Akasa Air", emoji: "🟡", series: ["QP-1392", "QP-1140"] },
    { code: "UK", name: "Vistara", emoji: "🟣", series: ["UK-995", "UK-811"] },
  ];

  const basePrice = estimateFare(from, to, cabinClass);
  const dateObj = date ? new Date(date) : new Date();

  const timeSlots = [
    { dep: "06:20 AM", arr: "08:35 AM", dur: "2h 15m", durationMins: 135 },
    { dep: "09:15 AM", arr: "11:40 AM", dur: "2h 25m", durationMins: 145 },
    { dep: "12:45 PM", arr: "03:05 PM", dur: "2h 20m", durationMins: 140 },
    { dep: "03:30 PM", arr: "06:00 PM", dur: "2h 30m", durationMins: 150 },
    { dep: "06:15 PM", arr: "08:45 PM", dur: "2h 30m", durationMins: 150 },
    { dep: "08:50 PM", arr: "11:15 PM", dur: "2h 25m", durationMins: 145 },
    { dep: "10:10 PM", arr: "12:40 AM+1", dur: "2h 30m", durationMins: 150 },
  ];

  const stopConfigs = [
    { stops: "Non-stop", stopCount: 0 },
    { stops: "Non-stop", stopCount: 0 },
    { stops: "Non-stop", stopCount: 0 },
    { stops: "1 Stop", stopCount: 1, via: "Hyderabad", stopDur: "1h 20m" },
    { stops: "Non-stop", stopCount: 0 },
    { stops: "Non-stop", stopCount: 0 },
    { stops: "1 Stop", stopCount: 1, via: "Bengaluru", stopDur: "1h 45m" },
  ];

  return airlines.flatMap((airline, ai) => {
    return airline.series.map((flightNo, si) => {
      const slotIdx = (ai * 2 + si) % timeSlots.length;
      const slot = timeSlots[slotIdx];
      const stopCfg = stopConfigs[slotIdx];
      const priceVariance = 0.85 + (ai * 0.07 + si * 0.05);
      const ecoPrice = Math.round(basePrice * priceVariance / 100) * 100 * pax;

      return {
        id: `${flightNo}-${date}`,
        flightNumber: flightNo,
        airline: airline.name,
        airlineCode: airline.code,
        airlineLogo: airline.emoji,
        logo: airline.emoji,
        dep: slot.dep,
        depCode: from,
        depFull: `${from} Airport`,
        depTerminal: "Terminal 1",
        arr: slot.arr,
        arrCode: to,
        arrFull: `${to} Airport`,
        arrTerminal: "Terminal 1",
        dur: slot.dur,
        durationMins: slot.durationMins,
        ...stopCfg,
        baggage: cabinClass === "Business" ? "35 kg" : "15 kg",
        meal: ["AI", "UK"].includes(airline.code) ? "Free Meal" : "Paid Meal",
        seat: ai < 2 ? "Standard" : "Preferred",
        refund: ai % 2 === 0 ? "Refundable" : "Non-Refundable",
        eco: ecoPrice,
        prem: Math.round(ecoPrice * 1.55 / 100) * 100,
        biz: Math.round(ecoPrice * 2.8 / 100) * 100,
        ecoSeats: Math.floor(Math.random() * 25) + 2,
        premSeats: Math.floor(Math.random() * 8) + 1,
        bizSeats: Math.floor(Math.random() * 4) + 1,
        aircraft: "Airbus A320",
        source: "fallback",
        date: dateObj.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
      };
    });
  });
};

// ─────────────────────────────────────────────
// Main: Live Flight Search
// ─────────────────────────────────────────────
const flightCache = new Map();
const CACHE_TTL = 8 * 60 * 1000; // 8 minutes

export const searchFlights = async (searchParams) => {
  const { from, to, date, adults = 1, children = 0, infants = 0, cabinClass = "Economy" } = searchParams;

  if (!from || !to || !date) {
    throw new Error("Please provide origin, destination, and date.");
  }

  const cacheKey = `${from}-${to}-${date}-${cabinClass}`;
  const cached = flightCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    console.info("[FlightSearch] Cache hit:", cacheKey);
    return cached.data;
  }

  // AviationStack free tier only supports real-time flights by route (not future scheduling)
  // We use the flights endpoint with dep_iata + arr_iata
  const url = `${BASE_URL}/flights?access_key=${API_KEY}&dep_iata=${from}&arr_iata=${to}&flight_status=scheduled&limit=50`;

  let apiFlights = [];
  let usedFallback = false;

  try {
    const response = await fetchWithTimeout(url, TIMEOUT_MS);
    if (!response.ok) throw new Error(`API error: ${response.status}`);
    const json = await response.json();

    if (json.error) {
      console.warn("[FlightSearch] API error:", json.error.message);
      throw new Error(json.error.message);
    }

    const rawFlights = json.data || [];

    if (rawFlights.length > 0) {
      apiFlights = rawFlights
        .filter((f) => f.departure?.iata && f.arrival?.iata)
        .map((f) => normalizeApiFlight(f, searchParams));
    } else {
      throw new Error("No live flights returned for this route.");
    }
  } catch (err) {
    console.warn("[FlightSearch] Live API unavailable, using fallback:", err.message);
    usedFallback = true;
    apiFlights = generateFallbackFlights(searchParams);
  }

  // Sort by price (economy) ascending by default
  apiFlights.sort((a, b) => (a.eco || 0) - (b.eco || 0));

  const result = { flights: apiFlights, usedFallback, from, to, date, cabinClass };

  flightCache.set(cacheKey, { ts: Date.now(), data: result });
  return result;
};

// ─────────────────────────────────────────────
// Smart recommendation tags
// ─────────────────────────────────────────────
export const tagFlights = (flights) => {
  if (!flights || flights.length === 0) return [];

  const sorted = [...flights];

  // Cheapest
  const cheapest = [...sorted].sort((a, b) => (a.eco || 0) - (b.eco || 0))[0];
  // Fastest
  const fastest = [...sorted].sort((a, b) => (a.durationMins || 999) - (b.durationMins || 999))[0];
  // Best value (non-stop + lowest price)
  const nonStop = sorted.filter((f) => f.stopCount === 0);
  const bestValue = nonStop.length
    ? [...nonStop].sort((a, b) => (a.eco || 0) - (b.eco || 0))[0]
    : cheapest;

  return sorted.map((f) => ({
    ...f,
    tags: [
      f.id === cheapest?.id ? "cheapest" : null,
      f.id === fastest?.id ? "fastest" : null,
      f.id === bestValue?.id && f.stopCount === 0 ? "best_value" : null,
    ].filter(Boolean),
  }));
};

// ─────────────────────────────────────────────
// Sorting helpers
// ─────────────────────────────────────────────
export const sortFlights = (flights, sortBy, cabinClass = "Economy") => {
  const priceKey = cabinClass === "Business" ? "biz" : cabinClass === "Premium Economy" ? "prem" : "eco";
  const copy = [...flights];
  switch (sortBy) {
    case "price_asc":  return copy.sort((a, b) => (a[priceKey] || 0) - (b[priceKey] || 0));
    case "price_desc": return copy.sort((a, b) => (b[priceKey] || 0) - (a[priceKey] || 0));
    case "duration":   return copy.sort((a, b) => (a.durationMins || 999) - (b.durationMins || 999));
    case "departure":  return copy.sort((a, b) => a.dep.localeCompare(b.dep));
    case "arrival":    return copy.sort((a, b) => a.arr.localeCompare(b.arr));
    default:           return copy;
  }
};

// ─────────────────────────────────────────────
// Filter helpers
// ─────────────────────────────────────────────
export const filterFlights = (flights, filters) => {
  const { stops, airlines, priceRange, depTimeRange, cabinClass } = filters;
  const priceKey = cabinClass === "Business" ? "biz" : cabinClass === "Premium Economy" ? "prem" : "eco";

  return flights.filter((f) => {
    if (stops && stops.length > 0) {
      const matchesStop =
        (stops.includes("nonstop") && f.stopCount === 0) ||
        (stops.includes("1stop") && f.stopCount === 1) ||
        (stops.includes("2plus") && f.stopCount >= 2);
      if (!matchesStop) return false;
    }

    if (airlines && airlines.length > 0) {
      if (!airlines.includes(f.airline)) return false;
    }

    if (priceRange) {
      const price = f[priceKey] || 0;
      if (price < priceRange[0] || price > priceRange[1]) return false;
    }

    if (depTimeRange) {
      const hour = parseInt(f.dep.split(":")[0]);
      const isPM = f.dep.includes("PM");
      const h24 = isPM && hour !== 12 ? hour + 12 : (!isPM && hour === 12 ? 0 : hour);
      if (h24 < depTimeRange[0] || h24 > depTimeRange[1]) return false;
    }

    return true;
  });
};
