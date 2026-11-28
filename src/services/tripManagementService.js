/**
 * TRIP MANAGEMENT SERVICE
 * Production-grade multi-stop trip system with real-time journey tracking
 * Supports segment-based pricing, real-time stop progression, and seat blocking
 */

import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  getDocs,
  query,
  where,
  writeBatch,
  serverTimestamp,
  runTransaction,
  limit
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const chunkArray = (items, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
};

const normalizeCity = (value = "") => value.trim().toLowerCase();
const getStopCity = (stop) => {
  if (!stop) return "";
  if (typeof stop === "string") return stop;
  return stop.city || "";
};

const buildStopCities = (trip) => {
  const stops = Array.isArray(trip.stops) ? trip.stops.map(getStopCity).filter(Boolean) : [];
  if (trip.from && !stops.length) stops.unshift(trip.from);
  if (trip.to && !stops.includes(trip.to)) stops.push(trip.to);
  return stops;
};

const resolveSegmentPrice = (trip, fromIndex, toIndex) => {
  const fromOrder = fromIndex + 1;
  const toOrder = toIndex + 1;
  if (Array.isArray(trip.segmentPricing)) {
    const exact = trip.segmentPricing.find(
      (seg) => seg.fromOrder === fromOrder && seg.toOrder === toOrder
    );
    if (exact) return Number(exact.price || 0);

    return trip.segmentPricing
      .filter((seg) => seg.toOrder - seg.fromOrder === 1 && seg.fromOrder >= fromOrder && seg.toOrder <= toOrder)
      .reduce((sum, seg) => sum + Number(seg.price || 0), 0);
  }

  if (Array.isArray(trip.segmentPrices) && trip.segmentPrices.length > 0) {
    return trip.segmentPrices
      .slice(fromIndex, toIndex)
      .reduce((sum, value) => sum + Number(value || 0), 0);
  }

  return Number(trip.basePrice || 0);
};

/**
 * TRIP STRUCTURE
 * ─────────────────────────────────────────────────────────────
 * {
 *   id: string,
 *   busId: string,
 *   operatorId: string,
 *   date: "YYYY-MM-DD",
 *   status: "scheduled" | "running" | "completed",
 *   currentStopIndex: number,
 *   stops: [
 *     {
 *       city: string,
 *       order: number,
 *       distanceFromStart: number,
 *       arrivalTime: "HH:MM" | null (first stop is null),
 *       departureTime: "HH:MM" | null (last stop is null),
 *       estimatedArrival: timestamp | null,
 *       actualArrival: timestamp | null,
 *       reachedAt: timestamp | null
 *     }
 *   ],
 *   segmentPricing: [
 *     {
 *       fromOrder: number,
 *       toOrder: number,
 *       from: string,
 *       to: string,
 *       distance: number,
 *       price: number,
 *       duration: string
 *     }
 *   ],
 *   busDetails: { busName, busType, layoutType, totalSeats, amenities },
 *   createdAt: timestamp,
 *   updatedAt: timestamp
 * }
 */

// ═══════════════════════════════════════════════════════════════════════════
// 1. CREATE TRIP WITH STOPS
// ═══════════════════════════════════════════════════════════════════════════

export async function validateBusRouteAssignment(busId, routeId) {
  if (!routeId) return true;
  const tripsRef = collection(db, "trips");
  const q = query(tripsRef, where("busId", "==", busId), limit(1));
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    const existingTrip = snapshot.docs[0].data();
    if (existingTrip.routeId && existingTrip.routeId !== routeId) {
      throw new Error("This bus is already assigned to a different route. A bus can only serve one route at a time.");
    }
  }
  return true;
}

export async function createTrip(operatorId, tripData) {
  if (tripData.routeId) {
    await validateBusRouteAssignment(tripData.busId, tripData.routeId);
  }
  if (!tripData.busId || !tripData.date || !Array.isArray(tripData.stops) || tripData.stops.length < 2) {
    throw new Error("Trip must have busId, date, and at least 2 stops.");
  }

  // Fetch bus details
  const busRef = doc(db, "buses", tripData.busId);
  const busSnap = await getDoc(busRef);
  if (!busSnap.exists()) throw new Error("Bus not found.");
  const busDetails = busSnap.data();

  // Validate stops
  const sortedStops = [...tripData.stops].sort((a, b) => a.order - b.order);
  if (sortedStops[0].order !== 1 || sortedStops[sortedStops.length - 1].order !== sortedStops.length) {
    throw new Error("Stop orders must be sequential starting from 1.");
  }

  // Auto-generate valid segments (prevent invalid reverse routes)
  const segmentPricing = [];
  if (Array.isArray(tripData.segmentPricing) && tripData.segmentPricing.length > 0) {
    // Use provided segments, validate they're forward-moving
    tripData.segmentPricing.forEach(seg => {
      const fromOrder = Number(seg.fromOrder);
      const toOrder = Number(seg.toOrder);
      if (!fromOrder || !toOrder || fromOrder >= toOrder) {
        throw new Error(`Invalid segment: from order must be less than to order. Got ${seg.fromOrder} -> ${seg.toOrder}`);
      }
      segmentPricing.push({
        fromOrder,
        toOrder,
        from: seg.from || sortedStops.find(s => s.order === fromOrder)?.city,
        to: seg.to || sortedStops.find(s => s.order === toOrder)?.city,
        distance: seg.distance || 0,
        price: Number(seg.price) || 0,
        duration: seg.duration || ""
      });
    });
  } else {
    // Auto-generate all valid forward segments
    for (let i = 0; i < sortedStops.length; i++) {
      for (let j = i + 1; j < sortedStops.length; j++) {
        const fromStop = sortedStops[i];
        const toStop = sortedStops[j];
        segmentPricing.push({
          fromOrder: fromStop.order,
          toOrder: toStop.order,
          from: fromStop.city,
          to: toStop.city,
          distance: (toStop.distanceFromStart || 0) - (fromStop.distanceFromStart || 0),
          price: 0,
          duration: ""
        });
      }
    }
  }

  if (segmentPricing.length === 0) {
    throw new Error("No valid segments generated. Ensure at least 2 stops.");
  }

  const tripDoc = {
    busId: tripData.busId,
    operatorId,
    routeId: tripData.routeId || null,
    date: tripData.date,
    status: "scheduled",
    currentStopIndex: 0,
    stops: sortedStops,
    segmentPricing,
    busDetails: {
      busName: busDetails.busName,
      busType: busDetails.busType,
      layoutType: busDetails.layoutType,
      totalSeats: busDetails.totalSeats,
      amenities: busDetails.amenities || []
    },
    category: tripData.category || "bus",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };


  const docRef = await addDoc(collection(db, "trips"), tripDoc);

  // Auto-create seats for all segments with initial availability
  await createSeatsForTrip(docRef.id, operatorId, segmentPricing, busDetails.totalSeats || 40);

  return { id: docRef.id, ...tripDoc };
}

/**
 * Create seat records for a trip
 * Each seat tracks which segment(s) it's booked for
 */
async function createSeatsForTrip(tripId, operatorId, segments, totalSeats) {
  const seatsRef = collection(db, "tripSeats");
  const batch = writeBatch(db);

  for (let s = 1; s <= totalSeats; s++) {
    const seatRef = doc(seatsRef);
    batch.set(seatRef, {
      tripId,
      operatorId,
      seatNumber: `S${s}`,
      status: "available",
      bookedSegments: [],
      price: 0,
      createdAt: serverTimestamp()
    });
  }

  // Batch commit (max 500 ops, with ~40 seats we're fine)
  if (totalSeats <= 450) {
    await batch.commit();
  } else {
    const chunksOf = 450;
    for (let i = 0; i < totalSeats; i += chunksOf) {
      // Handle larger batches if needed
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. REAL-TIME TRIP PROGRESSION
// ═══════════════════════════════════════════════════════════════════════════

export async function startTrip(tripId) {
  const tripRef = doc(db, "trips", tripId);
  await updateDoc(tripRef, {
    status: "running",
    currentStopIndex: 1,
    updatedAt: serverTimestamp()
  });
}

export async function updateTripStop(tripId, currentStopIndex) {
  if (!Number.isInteger(currentStopIndex) || currentStopIndex < 0) {
    throw new Error("currentStopIndex must be a non-negative integer.");
  }

  const tripRef = doc(db, "trips", tripId);
  const tripSnap = await getDoc(tripRef);
  if (!tripSnap.exists()) throw new Error("Trip not found.");

  const trip = tripSnap.data();
  if (currentStopIndex >= trip.stops.length) {
    throw new Error(`Stop index out of range. Trip has ${trip.stops.length} stops.`);
  }

  await updateDoc(tripRef, {
    currentStopIndex,
    updatedAt: serverTimestamp()
  });
}

export async function completeTrip(tripId) {
  const tripRef = doc(db, "trips", tripId);
  await updateDoc(tripRef, {
    status: "completed",
    updatedAt: serverTimestamp()
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. GET TRIP DETAILS
// ═══════════════════════════════════════════════════════════════════════════

export async function getTripById(tripId) {
  const tripRef = doc(db, "trips", tripId);
  const tripSnap = await getDoc(tripRef);
  if (!tripSnap.exists()) return null;
  return { id: tripSnap.id, ...tripSnap.data() };
}

export async function getOperatorTrips(operatorId, filters = {}) {
  const q = query(
    collection(db, "trips"),
    where("operatorId", "==", operatorId)
  );

  const snap = await getDocs(q);
  const trips = [];
  for (const d of snap.docs) { const tripData = { id: d.id, ...d.data() }; const updatedTrip = await autoUpdateTripStatus(tripData); trips.push(updatedTrip); }

  // Client-side filtering
  return trips.filter(trip => {
    if (filters.date && trip.date !== filters.date) return false;
    if (filters.status && trip.status !== filters.status) return false;
    return true;
  }).sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    if (dateA !== dateB) return dateB - dateA;
    return (a.stops[0]?.departureTime || "").localeCompare(b.stops[0]?.departureTime || "");
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. SEARCH TRIPS BY STOPS
// ═══════════════════════════════════════════════════════════════════════════

export async function searchTrips(fromCity, toCity, date, category = "bus") {
  const normalizedFrom = normalizeCity(fromCity);
  const normalizedTo = normalizeCity(toCity);

  const tripsQuery = query(
    collection(db, "trips"),
    where("date", "==", date),
    where("status", "in", ["scheduled", "active"]),
    where("category", "==", category)
  );

  const tripsSnap = await getDocs(tripsQuery);


  const results = [];

  const processTripDoc = async (docSnap, options) => {
    const trip = { id: docSnap.id, ...docSnap.data() };
    const stops = Array.isArray(trip.stops) ? trip.stops : [];
    const stopCities = stops.map(getStopCity).filter(Boolean);
    const fromStopIdx = stopCities.findIndex((city) => normalizeCity(city) === normalizedFrom);
    const toStopIdx = stopCities.findIndex((city) => normalizeCity(city) === normalizedTo);

    if (fromStopIdx === -1 || toStopIdx === -1 || fromStopIdx >= toStopIdx) return null;

    const departureStop = stops[fromStopIdx];
    const arrivalStop = stops[toStopIdx];
    const departureTime = departureStop?.departureTime || departureStop?.arrivalTime || "TBD";
    const arrivalTime = arrivalStop?.arrivalTime || arrivalStop?.departureTime || "TBD";
    const price = resolveSegmentPrice(trip, fromStopIdx, toStopIdx);

    let seatsLeft = trip.busDetails?.totalSeats || 0;
    try {
      const seatCountQuery = query(
        collection(db, options.seatCollection),
        where("tripId", "==", trip.id)
      );
      const seatCountSnap = await getDocs(seatCountQuery);
      seatsLeft = seatCountSnap.docs.filter((docSnap) => {
        const seat = docSnap.data();
        if (options.useSegmentAvailability) {
          const hasBookedConflict = seat.bookedSegments?.some(
            (seg) => !(seg.toOrder <= departureStop.order || seg.fromOrder >= arrivalStop.order)
          );
          if (hasBookedConflict) return false;
        }

        if (seat.status === "locked" && seat.expiresAt) {
          const expiresMs = typeof seat.expiresAt.toMillis === "function"
            ? seat.expiresAt.toMillis()
            : Number(seat.expiresAt) || 0;
          return expiresMs < Date.now();
        }

        return seat.status !== "booked";
      }).length;
    } catch (err) {
      console.warn("Unable to calculate seats left for trip", trip.id, err);
    }

    return {
      ...trip,
      id: trip.id,
      name: trip.busDetails?.busName || trip.busName || trip.operatorName || trip.operator || "GoYatri Trip",
      operatorId: trip.operatorId || trip.operator?.id || null,
      operatorName: trip.operatorName || trip.operator || trip.busDetails?.busName || trip.busName || null,
      rating: 4.5,
      type: trip.busDetails?.busType || trip.busType || "A/C Seater",
      amenities: trip.busDetails?.amenities || trip.amenities || ["ac", "wifi", "charging"],
      departure: {
        time: departureTime,
        location: departureStop?.city || fromCity,
      },
      arrival: {
        time: arrivalTime,
        location: arrivalStop?.city || toCity,
      },
      duration: "TBD",
      price,
      seatsLeft,
      from: departureStop?.city || fromCity,
      to: arrivalStop?.city || toCity,
      fromStopOrder: departureStop?.order || fromStopIdx + 1,
      toStopOrder: arrivalStop?.order || toStopIdx + 1,
      segmentPrice: price,
      distance: arrivalStop?.distanceFromStart && departureStop?.distanceFromStart ? Math.max(0, arrivalStop.distanceFromStart - departureStop.distanceFromStart) : 0,
      seatCollection: options.seatCollection,
      fromStopIndex: fromStopIdx,
      toStopIndex: toStopIdx,
    };
  };

  for (const docSnap of tripsSnap.docs) {
    const tripResult = await processTripDoc(docSnap, {
      seatCollection: "tripSeats",
      useSegmentAvailability: true,
    });
    if (tripResult) results.push(tripResult);
  }


  return results;
}

export async function lockTripSeats(tripId, seatNumbers = [], fromOrder, toOrder, userId) {
  if (!userId) throw new Error("User is required to lock seats.");
  if (!Array.isArray(seatNumbers) || seatNumbers.length === 0) {
    throw new Error("No seats selected for locking.");
  }

  const seatsRef = collection(db, "tripSeats");
  const chunks = chunkArray(seatNumbers, 10);
  const seatRefs = [];

  for (const chunk of chunks) {
    const q = query(seatsRef, where("tripId", "==", tripId), where("seatNumber", "in", chunk));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => seatRefs.push(docSnap.ref));
  }

  if (seatRefs.length !== seatNumbers.length) {
    throw new Error("One or more seats could not be found for this trip.");
  }

  await runTransaction(db, async (transaction) => {
    const now = Date.now();
    const docs = [];

    for (const seatRef of seatRefs) {
      docs.push(await transaction.get(seatRef));
    }

    docs.forEach((docSnap) => {
      if (!docSnap.exists()) {
        throw new Error("One or more selected seats no longer exist.");
      }
      const seat = docSnap.data();
      const hasBookedConflict = seat.bookedSegments?.some(
        (seg) => !(seg.toOrder <= fromOrder || seg.fromOrder >= toOrder)
      );
      if (hasBookedConflict) {
        throw new Error(`Seat ${seat.seatNumber} is already booked for this segment.`);
      }

      if (seat.status === "locked") {
        const expiresMs = typeof seat.expiresAt?.toMillis === "function"
          ? seat.expiresAt.toMillis()
          : Number(seat.expiresAt) || 0;
        if (seat.lockedBy !== userId && expiresMs > now) {
          throw new Error(`Seat ${seat.seatNumber} is temporarily locked by someone else.`);
        }
      }
    });

    const expiresAt = now + 5 * 60 * 1000;
    docs.forEach((docSnap) => {
      transaction.update(docSnap.ref, {
        status: "locked",
        lockedBy: userId,
        expiresAt,
        lockedSegment: { fromOrder, toOrder, userId, expiresAt },
      });
    });
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. SEGMENT-AWARE SEAT MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════

export async function getAvailableSeats(tripId, fromStopOrder, toStopOrder) {
  const q = query(
    collection(db, "tripSeats"),
    where("tripId", "==", tripId)
  );

  const snap = await getDocs(q);
  const available = [];
  const now = Date.now();

  snap.forEach(d => {
    const seat = d.data();
    const hasBookedConflict = seat.bookedSegments?.some(
      (seg) => !(seg.toOrder <= fromStopOrder || seg.fromOrder >= toStopOrder)
    );
    if (hasBookedConflict) return;

    const lockExpiresMs = seat.expiresAt
      ? typeof seat.expiresAt?.toMillis === "function"
        ? seat.expiresAt.toMillis()
        : Number(seat.expiresAt) || 0
      : 0;
    const isLocked = seat.status === "locked" && lockExpiresMs > now;
    if (isLocked) return;

    available.push({ id: d.id, ...seat });
  });

  return available;
}

export async function blockSeatsForSegment(tripId, seatNumbers, fromStopOrder, toStopOrder, bookingId) {
  const batch = writeBatch(db);
  const seatsRef = collection(db, "tripSeats");
  const chunks = chunkArray(seatNumbers, 10);
  const docs = [];

  for (const chunk of chunks) {
    const q = query(seatsRef, where("tripId", "==", tripId), where("seatNumber", "in", chunk));
    const snap = await getDocs(q);
    snap.forEach(docSnap => docs.push(docSnap));
  }

  if (docs.length !== seatNumbers.length) {
    throw new Error("Some seats not found for this trip.");
  }

  docs.forEach(docSnap => {
    const seat = docSnap.data();
    const newSegments = [...(seat.bookedSegments || [])];

    for (const existing of newSegments) {
      if (!(existing.toOrder <= fromStopOrder || existing.fromOrder >= toStopOrder)) {
        throw new Error(`Seat ${seat.seatNumber} conflicts with existing booking.`);
      }
    }

    newSegments.push({ fromOrder: fromStopOrder, toOrder: toStopOrder, bookingId });

    batch.update(docSnap.ref, {
      status: "booked",
      bookedSegments: newSegments,
      updatedAt: serverTimestamp()
    });
  });

  await batch.commit();
}

export async function releaseSeatsForSegment(tripId, bookingId) {
  const q = query(
    collection(db, "tripSeats"),
    where("tripId", "==", tripId)
  );

  const snap = await getDocs(q);
  const batch = writeBatch(db);

  snap.forEach(docSnap => {
    const seat = docSnap.data();
    const updatedSegments = (seat.bookedSegments || []).filter(seg => seg.bookingId !== bookingId);
    if (updatedSegments.length === seat.bookedSegments?.length) return;

    if (updatedSegments.length === 0) {
      batch.update(docSnap.ref, {
        status: "available",
        bookedSegments: [],
        updatedAt: serverTimestamp()
      });
    } else {
      batch.update(docSnap.ref, {
        bookedSegments: updatedSegments,
        status: "booked",
        updatedAt: serverTimestamp()
      });
    }
  });

  await batch.commit();
}

// ═══════════════════════════════════════════════════════════════════════════
// 6. TRIP UPDATES
// ═══════════════════════════════════════════════════════════════════════════

export async function updateTripSegmentPrice(tripId, fromOrder, toOrder, price) {
  const tripRef = doc(db, "trips", tripId);
  const tripSnap = await getDoc(tripRef);
  if (!tripSnap.exists()) throw new Error("Trip not found.");

  const trip = tripSnap.data();
  const updatedPricing = trip.segmentPricing.map(seg => {
    if (seg.fromOrder === fromOrder && seg.toOrder === toOrder) {
      return { ...seg, price: Number(price) };
    }
    return seg;
  });

  await updateDoc(tripRef, {
    segmentPricing: updatedPricing,
    updatedAt: serverTimestamp()
  });
}

export async function deleteTrip(tripId) {
  const tripRef = doc(db, "trips", tripId);
  const tripSnap = await getDoc(tripRef);
  if (!tripSnap.exists()) throw new Error("Trip not found.");

  // Delete seats
  const seatsRef = collection(db, "tripSeats");
  const seatsQ = query(seatsRef, where("tripId", "==", tripId));
  const seatsSnap = await getDocs(seatsQ);
  const batch = writeBatch(db);

  seatsSnap.forEach(d => batch.delete(d.ref));
  batch.delete(tripRef);

  await batch.commit();
}

export const autoUpdateTripStatus = async (trip) => {
  if (!trip || !trip.date || !trip.stops || trip.stops.length === 0) return trip;
  if (trip.status === "completed" || trip.status === "cancelled") return trip;

  try {
    const todayStr = trip.date;
    const firstStop = trip.stops[0];
    const lastStop = trip.stops[trip.stops.length - 1];

    const parseTime = (timeStr) => {
      if (!timeStr) return 0;
      let time = timeStr;
      let hours = 0, minutes = 0;
      
      if (timeStr.includes(' ')) {
        const [t, mod] = timeStr.split(' ');
        [hours, minutes] = t.split(':').map(Number);
        if (mod.toUpperCase() === 'PM' && hours < 12) hours += 12;
        if (mod.toUpperCase() === 'AM' && hours === 12) hours = 0;
      } else {
        [hours, minutes] = timeStr.split(':').map(Number);
      }
      
      return new Date(`${todayStr}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`).getTime();
    };

    const startTime = parseTime(firstStop.departureTime || firstStop.arrivalTime);
    let endTime = parseTime(lastStop.arrivalTime || lastStop.departureTime);
    
    if (endTime < startTime) {
       endTime += 24 * 60 * 60 * 1000;
    }

    const now = Date.now();
    let newStatus = trip.status;

    if (now >= endTime) {
      newStatus = "completed";
    } else if (now >= startTime && now < endTime) {
      newStatus = "running";
    }

    if (newStatus !== trip.status) {
      await updateDoc(doc(db, "trips", trip.id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      return { ...trip, status: newStatus };
    }
  } catch (error) {
    console.error("Auto-update trip failed:", error);
  }
  
  return trip;
};


