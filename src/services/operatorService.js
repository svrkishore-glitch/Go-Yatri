import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  setDoc,
  query, 
  where, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  writeBatch,
  serverTimestamp
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// ─── OPERATOR PROFILE ──────────────────────────────────────────────────────────

/**
 * Get operator profile from the `users` collection (created by Admin)
 * plus any extended profile data from `operatorProfiles` sub-collection.
 */
export async function getOperatorProfile(operatorId) {
  const userRef = doc(db, "users", operatorId);
  const userSnap = await getDoc(userRef);
  const userData = userSnap.exists() ? userSnap.data() : {};

  const profileRef = doc(db, "operatorProfiles", operatorId);
  const profileSnap = await getDoc(profileRef);
  const profileData = profileSnap.exists() ? profileSnap.data() : {};

  return { uid: operatorId, ...userData, ...profileData };
}

/**
 * Upsert extended operator profile data into `operatorProfiles`.
 * This never touches auth or the admin-controlled `users` document.
 */
export async function updateOperatorProfile(operatorId, profileData) {
  const profileRef = doc(db, "operatorProfiles", operatorId);
  await setDoc(profileRef, {
    ...profileData,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

// ─── ROUTES ────────────────────────────────────────────────────────────────────

export async function getOperatorRoutes(operatorId) {
  const q = query(collection(db, "routes"), where("operatorId", "==", operatorId));
  const snap = await getDocs(q);
  const routes = [];
  snap.forEach(d => routes.push({ id: d.id, ...d.data() }));
  // Sort client-side to avoid composite index requirement
  routes.sort((a, b) => {
    const at = a.createdAt?.toMillis?.() ?? 0;
    const bt = b.createdAt?.toMillis?.() ?? 0;
    return bt - at;
  });
  return routes;
}

export async function createRoute(operatorId, routeData) {
  const docRef = await addDoc(collection(db, "routes"), {
    ...routeData,
    operatorId,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id, ...routeData, operatorId };
}

export async function deleteRoute(routeId) {
  await deleteDoc(doc(db, "routes", routeId));
}

export async function updateRoute(routeId, routeData) {
  await updateDoc(doc(db, "routes", routeId), routeData);
}

export async function createRoutesBulk(operatorId, routesList) {
  const batch = writeBatch(db);
  const results = [];

  routesList.forEach(routeData => {
    const docRef = doc(collection(db, "routes"));
    const data = {
      ...routeData,
      operatorId,
      createdAt: serverTimestamp()
    };
    batch.set(docRef, data);
    results.push({ id: docRef.id, ...data });
  });

  await batch.commit();
  return results;
}

// ─── TRIPS ─────────────────────────────────────────────────────────────────────

/**
 * Fetch operator's trip instances sorted client-side (avoids composite index).
 */
// Trips and Status management moved to tripManagementService.js



// ─── SEATS ─────────────────────────────────────────────────────────────────────

const parseExpiresAt = (expiresAt) => {
  if (!expiresAt) return 0;
  if (typeof expiresAt?.toMillis === "function") return expiresAt.toMillis();
  return Number(expiresAt) || 0;
};

export async function getTripSeats(tripId) {
  const q = query(collection(db, "tripSeats"), where("tripId", "==", tripId));

  const snap = await getDocs(q);
  const seats = [];
  const now = Date.now();

  snap.forEach(d => {
    const data = d.data();
    // Auto-release expired locks
    const expiresMs = parseExpiresAt(data.expiresAt);
    if (data.status === "locked" && expiresMs && expiresMs < now) {
      data.status = "available";
      data.lockedBy = null;
      data.expiresAt = null;
    }
    seats.push({ id: d.id, ...data });
  });

  // Natural sort: S1, S2, … S10, S11
  seats.sort((a, b) => {
    const na = parseInt(a.seatNumber.replace("S", ""), 10);
    const nb = parseInt(b.seatNumber.replace("S", ""), 10);
    return na - nb;
  });
  return seats;
}

// ─── BUSES ─────────────────────────────────────────────────────────────────────

export async function getOperatorBuses(operatorId) {
  const q = query(collection(db, "buses"), where("operatorId", "==", operatorId));
  const snap = await getDocs(q);
  const buses = [];
  snap.forEach(d => buses.push({ id: d.id, ...d.data() }));
  buses.sort((a, b) => {
    const at = a.createdAt?.toMillis?.() ?? 0;
    const bt = b.createdAt?.toMillis?.() ?? 0;
    return bt - at;
  });
  return buses;
}

export async function createBus(operatorId, busData) {
  const docRef = await addDoc(collection(db, "buses"), {
    ...busData,
    operatorId,
    createdAt: serverTimestamp()
  });
  return { id: docRef.id, ...busData, operatorId };
}

export async function updateBus(busId, busData) {
  await updateDoc(doc(db, "buses", busId), busData);
}

export async function deleteBus(busId) {
  await deleteDoc(doc(db, "buses", busId));
}

export async function createBusesBulk(operatorId, busesList) {
  const batch = writeBatch(db);
  const results = [];

  busesList.forEach(busData => {
    const docRef = doc(collection(db, "buses"));
    const data = {
      ...busData,
      operatorId,
      createdAt: serverTimestamp()
    };
    batch.set(docRef, data);
    results.push({ id: docRef.id, ...data });
  });

  await batch.commit();
  return results;
}

// ─── SCHEDULES ─────────────────────────────────────────────────────────────────

export async function getOperatorSchedules(operatorId) {
  const q = query(collection(db, "schedules"), where("operatorId", "==", operatorId));
  const snap = await getDocs(q);
  const schedules = [];
  snap.forEach(d => schedules.push({ id: d.id, ...d.data() }));
  schedules.sort((a, b) => {
    const at = a.createdAt?.toMillis?.() ?? 0;
    const bt = b.createdAt?.toMillis?.() ?? 0;
    return bt - at;
  });
  return schedules;
}

/**
 * Creates a schedule and bulk-generates trip instances + seats atomically.
 * Duplicate-check: skips dates where a trip with same scheduleId already exists.
 */
function buildRouteStops(routeDetails, scheduleData) {
  const stops = [];
  if (routeDetails.from) {
    stops.push({
      city: routeDetails.from,
      order: 1,
      distanceFromStart: 0,
      arrivalTime: null,
      departureTime: scheduleData.departureTime || ""
    });
  }

  if (Array.isArray(routeDetails.stops)) {
    routeDetails.stops.forEach((city, index) => {
      stops.push({
        city,
        order: index + 2,
        distanceFromStart: 0,
        arrivalTime: null,
        departureTime: null
      });
    });
  }

  stops.push({
    city: routeDetails.to,
    order: (routeDetails.stops?.length || 0) + 2,
    distanceFromStart: Number(routeDetails.distance) || 0,
    arrivalTime: scheduleData.arrivalTime || "",
    departureTime: null
  });

  return stops;
}

function buildSegmentPricing(routeDetails) {
  const prices = Array.isArray(routeDetails.segmentPrices) ? routeDetails.segmentPrices.map((price) => Number(price || 0)) : [];
  const stopCities = [routeDetails.from, ...(routeDetails.stops || []), routeDetails.to].filter(Boolean);
  const pricing = [];

  for (let i = 0; i < stopCities.length - 1; i += 1) {
    pricing.push({
      fromOrder: i + 1,
      toOrder: i + 2,
      from: stopCities[i],
      to: stopCities[i + 1],
      distance: 0,
      price: prices[i] || 0,
      duration: ""
    });
  }

  return pricing;
}

export async function createScheduleAndGenerateTrips(operatorId, scheduleData, busDetails, routeDetails) {
  // 1. Save schedule first
  const scheduleRef = await addDoc(collection(db, "schedules"), {
    ...scheduleData,
    operatorId,
    isActive: true,
    createdAt: serverTimestamp()
  });
  const scheduleId = scheduleRef.id;

  // 2. Compute dates to generate
  const datesToGenerate = computeDates(scheduleData);
  if (datesToGenerate.length === 0) {
    return { id: scheduleId, ...scheduleData, operatorId, isActive: true };
  }

  // 3. Check existing trips for this schedule (dedup guard)
  const existingQ = query(
    collection(db, "trips"),
    where("scheduleId", "==", scheduleId)
  );

  const existingSnap = await getDocs(existingQ);
  const existingDates = new Set();
  existingSnap.forEach(d => existingDates.add(d.data().date));

  const newDates = datesToGenerate.filter(d => !existingDates.has(d));
  if (newDates.length === 0) {
    return { id: scheduleId, ...scheduleData, operatorId, isActive: true };
  }

  // 4. Batch write trips + seats (Firestore batch limit is 500 ops)
  // Each trip = 1 op + N seat ops. Split into chunks if needed.
  const totalSeats = busDetails.totalSeats || 40;
  const OPS_PER_TRIP = 1 + totalSeats;
  const MAX_OPS = 490;
  const tripsPerBatch = Math.floor(MAX_OPS / OPS_PER_TRIP);

  for (let i = 0; i < newDates.length; i += tripsPerBatch) {
    const chunk = newDates.slice(i, i + tripsPerBatch);
    const batch = writeBatch(db);

    for (const date of chunk) {
      const routeStops = buildRouteStops(routeDetails, scheduleData);
      const routeSegmentPricing = buildSegmentPricing(routeDetails);
      const totalRoutePrice = routeSegmentPricing.reduce((sum, segment) => sum + Number(segment.price || 0), 0);

      const tripRef = doc(collection(db, "trips"));
      batch.set(tripRef, {
        scheduleId,
        routeId: scheduleData.routeId,
        busId: scheduleData.busId,
        operatorId,
        date,
        departureTime: scheduleData.departureTime,
        arrivalTime: scheduleData.arrivalTime || "",
        basePrice: scheduleData.basePrice,
        status: "active",
        busDetails: {
          busName: busDetails.busName,
          busType: busDetails.busType,
          layoutType: busDetails.layoutType,
          totalSeats,
          amenities: busDetails.amenities || []
        },
        from: routeDetails.from,
        to: routeDetails.to,
        stops: routeStops,
        segmentPricing: routeSegmentPricing,
        segmentPrices: routeDetails.segmentPrices || [],
        totalRoutePrice,
        category: routeDetails.category || "bus",
        seatCollection: "tripSeats",
        createdAt: serverTimestamp()
      });

      for (let s = 1; s <= totalSeats; s++) {
        const seatRef = doc(collection(db, "tripSeats"));
        batch.set(seatRef, {
          tripId: tripRef.id,
          operatorId,
          seatNumber: `S${s}`,
          status: "available",
          bookedSegments: [],
          price: scheduleData.basePrice,
          createdAt: serverTimestamp()
        });
      }
    }

    await batch.commit();
  }

  return { id: scheduleId, ...scheduleData, operatorId, isActive: true };
}

export async function toggleScheduleStatus(scheduleId, isActive) {
  await updateDoc(doc(db, "schedules", scheduleId), { isActive });
}

// Helper: compute dates for a schedule
function computeDates(scheduleData) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (scheduleData.scheduleType === "custom") {
    return (scheduleData.customDates || []).filter(d => d.match(/^\d{4}-\d{2}-\d{2}$/));
  }

  const DAYS_MAP = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];

    if (scheduleData.scheduleType === "daily") {
      dates.push(dateStr);
    } else if (scheduleData.scheduleType === "weekly") {
      if (scheduleData.weeklyDays?.includes(DAYS_MAP[d.getDay()])) {
        dates.push(dateStr);
      }
    }
  }
  return dates;
}

// ─── BOOKINGS ──────────────────────────────────────────────────────────────────

export async function getOperatorBookings(operatorId) {
  const q = query(collection(db, "bookings"), where("operatorId", "==", operatorId));
  const snap = await getDocs(q);
  const bookings = [];
  snap.forEach(d => {
    const data = d.data();
    bookings.push({
      id: d.id,
      ...data,
      userName: data.userName || data.passengers?.[0]?.name || data.contact?.name || "",
      email: data.email || data.contact?.email || "",
      phone: data.phone || data.contact?.mobile || data.contact?.phone || "",
    });
  });

  bookings.sort((a, b) => {
    const at = a.createdAt?.toMillis?.() ?? (typeof a.createdAt === "string" ? new Date(a.createdAt).getTime() : 0);
    const bt = b.createdAt?.toMillis?.() ?? (typeof b.createdAt === "string" ? new Date(b.createdAt).getTime() : 0);
    return bt - at;
  });
  return bookings;
}
