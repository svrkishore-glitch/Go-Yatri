/**
 * MASTER TRIP SERVICE
 * Unified service for searching, viewing, and managing trips across all modes (Bus, Flight, Train).
 * This service consolidates logic from tripService and tripManagementService to ensure data consistency.
 */

import { 
  collection, 
  query, 
  where, 
  getDocs, 
  doc, 
  getDoc, 
  onSnapshot,
  runTransaction,
  orderBy
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Re-export management functions from the management service to avoid duplication
export * from "./tripManagementService";

const normalizeCity = (value = "") => {
  const raw = typeof value === "string" ? value : value?.name || value?.city || value?.code || "";
  return raw.trim().toLowerCase();
};

const cityName = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  return (value.city || value.name || value.label || "").trim();
};

const cityCode = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 4)
    .toUpperCase();

/**
 * Places shown in the home bus search dropdown.
 * Built from operator routes and scheduled trips so users only search real service areas.
 */
export async function getBusSearchCities() {
  const cityMap = new Map();

  const addCity = (value, source = "Operator route") => {
    const name = cityName(value);
    if (!name) return;

    const key = normalizeCity(name);
    if (!cityMap.has(key)) {
      cityMap.set(key, {
        name,
        code: cityCode(name),
        desc: source,
      });
    }
  };

  try {
    const [routesSnap, tripsSnap] = await Promise.all([
      getDocs(collection(db, "routes")),
      getDocs(collection(db, "trips")),
    ]);

    routesSnap.forEach((docSnap) => {
      const route = docSnap.data();
      addCity(route.from, "Operator route");
      addCity(route.to, "Operator route");
      if (Array.isArray(route.stops)) {
        route.stops.forEach((stop) => addCity(stop, "Route stop"));
      }
    });

    tripsSnap.forEach((docSnap) => {
      const trip = docSnap.data();
      const isBusTrip = (trip.category || "bus") === "bus";
      const isSearchable = ["scheduled", "active", "running"].includes(trip.status);
      if (!isBusTrip || !isSearchable) return;

      if (Array.isArray(trip.stops)) {
        trip.stops.forEach((stop) => addCity(stop, "Available trip stop"));
      } else {
        addCity(trip.from, "Available trip");
        addCity(trip.to, "Available trip");
      }
    });

    return Array.from(cityMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    console.error("Error loading bus search cities:", error);
    return [];
  }
}

/**
 * Enhanced search for trips with segment-aware availability
 */
export async function searchTrips(category, fromCity, toCity, date) {
  const normalizedFrom = normalizeCity(fromCity);
  const normalizedTo = normalizeCity(toCity);

  try {
    const tripsQuery = query(
      collection(db, "trips"),
      where("date", "==", date),
      where("status", "in", ["scheduled", "active", "running"]),
      where("category", "==", category)
    );

    const tripsSnap = await getDocs(tripsQuery);
    const results = [];

    // Process each trip to check segment availability and resolve pricing
    for (const docSnap of tripsSnap.docs) {
      const trip = { id: docSnap.id, ...docSnap.data() };
      const stops = Array.isArray(trip.stops) ? trip.stops : [];
      
      // Find the relevant stops in the trip
      const fromStopIdx = stops.findIndex(s => normalizeCity(s.city) === normalizedFrom);
      const toStopIdx = stops.findIndex(s => normalizeCity(s.city) === normalizedTo);

      // Skip if route doesn't match search criteria
      if (fromStopIdx === -1 || toStopIdx === -1 || fromStopIdx >= toStopIdx) continue;

      const departureStop = stops[fromStopIdx];
      const arrivalStop = stops[toStopIdx];

      // Calculate price for this specific segment
      const price = resolveSegmentPrice(trip, fromStopIdx, toStopIdx);

      // Calculate real-time seat availability
      const seatsLeft = await calculateAvailableSeats(trip.id, departureStop.order, arrivalStop.order, trip.busDetails?.totalSeats || 40);

      results.push({
        ...trip,
        name: trip.busDetails?.busName || trip.operatorName || "GoYatri Trip",
        operatorName: trip.operatorName || trip.busDetails?.busName || "GoYatri",
        type: trip.busDetails?.busType || "Standard",
        rating: 4.5, // Default rating
        amenities: trip.busDetails?.amenities || ["ac", "wifi"],
        departure: {
          time: departureStop.departureTime || departureStop.arrivalTime || "TBD",
          location: departureStop.city,
        },
        arrival: {
          time: arrivalStop.arrivalTime || arrivalStop.departureTime || "TBD",
          location: arrivalStop.city,
        },
        duration: calculateDuration(departureStop.departureTime, arrivalStop.arrivalTime),
        price,
        seatsLeft,
        from: departureStop.city,
        to: arrivalStop.city,
        fromStopOrder: departureStop.order,
        toStopOrder: arrivalStop.order,
        fromStopIndex: fromStopIdx,
        toStopIndex: toStopIdx,
        seatCollection: "tripSeats"
      });
    }

    return results;
  } catch (error) {
    console.error(`Error searching ${category} trips:`, error);
    throw error;
  }
}

/**
 * Get full trip details including seat map
 */
export async function getTripDetails(tripId) {
  try {
    const tripRef = doc(db, "trips", tripId);
    const tripSnap = await getDoc(tripRef);
    
    if (!tripSnap.exists()) return null;

    const data = tripSnap.data();
    return {
      id: tripSnap.id,
      ...data,
      seatCollection: "tripSeats"
    };
  } catch (error) {
    console.error("Error fetching trip details:", error);
    throw error;
  }
}

/**
 * Get seats for a trip with real-time status
 */
export function subscribeToTripSeats(tripId, callback) {
  const q = query(
    collection(db, "tripSeats"),
    where("tripId", "==", tripId)
  );

  return onSnapshot(q, (snap) => {
    const seats = [];
    snap.forEach(d => seats.push({ id: d.id, ...d.data() }));
    
    // Natural sort: S1, S2, ...
    seats.sort((a, b) => {
      const na = parseInt(a.seatNumber.replace("S", ""), 10);
      const nb = parseInt(b.seatNumber.replace("S", ""), 10);
      return na - nb;
    });
    
    callback(seats);
  });
}

// ─── PRIVATE HELPERS ─────────────────────────────────────────────────────────

async function calculateAvailableSeats(tripId, fromOrder, toOrder, totalCapacity) {
  try {
    const q = query(collection(db, "tripSeats"), where("tripId", "==", tripId));
    const snap = await getDocs(q);
    const now = Date.now();

    const availableCount = snap.docs.filter(d => {
      const seat = d.data();
      
      // Check for segment conflicts
      const hasConflict = seat.bookedSegments?.some(
        seg => !(seg.toOrder <= fromOrder || seg.fromOrder >= toOrder)
      );
      if (hasConflict) return false;

      // Check for active locks
      if (seat.status === "locked") {
        const expiresMs = seat.expiresAt?.toMillis ? seat.expiresAt.toMillis() : Number(seat.expiresAt) || 0;
        if (expiresMs > now) return false;
      }

      return seat.status !== "booked";
    }).length;

    return availableCount;
  } catch (err) {
    console.warn("Seat calculation failed for", tripId, err);
    return totalCapacity;
  }
}

function resolveSegmentPrice(trip, fromIndex, toIndex) {
  const fromOrder = fromIndex + 1;
  const toOrder = toIndex + 1;

  if (Array.isArray(trip.segmentPricing)) {
    const exact = trip.segmentPricing.find(
      seg => seg.fromOrder === fromOrder && seg.toOrder === toOrder
    );
    if (exact) return Number(exact.price || 0);

    // Cumulative price if exact segment not found
    return trip.segmentPricing
      .filter(seg => seg.toOrder - seg.fromOrder === 1 && seg.fromOrder >= fromOrder && seg.toOrder <= toOrder)
      .reduce((sum, seg) => sum + Number(seg.price || 0), 0);
  }

  return Number(trip.basePrice || 0);
}

function calculateDuration(dep, arr) {
  if (!dep || !arr) return "TBD";
  try {
    const [h1, m1] = dep.split(':').map(Number);
    const [h2, m2] = arr.split(':').map(Number);
    
    let diffMinutes = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (diffMinutes < 0) diffMinutes += 24 * 60; // Next day arrival
    
    const h = Math.floor(diffMinutes / 60);
    const m = diffMinutes % 60;
    return `${h}h ${m > 0 ? m + 'm' : '00m'}`;
  } catch (e) {
    return "TBD";
  }
}

export async function getOffers() {
  try {
    const q = query(collection(db, "offers"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const offers = [];
    snap.forEach(d => offers.push({ id: d.id, ...d.data() }));
    return offers;
  } catch (error) {
    console.error("Error fetching offers:", error);
    return [];
  }
}


