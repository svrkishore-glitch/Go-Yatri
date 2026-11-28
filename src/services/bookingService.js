import { collection, addDoc, query, where, getDocs, doc, getDoc, runTransaction, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { notifyBookingSuccess, notifyBookingCancellation } from "./notificationService";
import { validateSeatForBooking } from "./seatValidation";

const chunkArray = (items, chunkSize) => {
  const chunks = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
};

const parseExpiresAt = (expiresAt) => {
  if (!expiresAt) return 0;
  if (typeof expiresAt?.toMillis === "function") return expiresAt.toMillis();
  return Number(expiresAt) || 0;
};

const nowIso = () => new Date().toISOString();
const generatePublicId = (prefix) => `${prefix}${Math.floor(1000000 + Math.random() * 9000000)}`;
const getSeatLabels = (bookingData) => {
  if (Array.isArray(bookingData.seats) && bookingData.seats.length > 0) return bookingData.seats;
  return (bookingData.selectedSeats || []).map((seat) => seat.label || seat.seatNumber).filter(Boolean);
};

const getSeatCollectionName = (bookingData) => {
  return bookingData?.seatCollection === "tripSeats" ? "tripSeats" : "seats";
};

const getSeatDocumentRefs = async (tripId, seatLabels, seatCollectionName) => {
  const seatsRef = collection(db, seatCollectionName);
  const chunks = chunkArray(seatLabels, 10);
  const seatDocs = [];

  for (const chunk of chunks) {
    const q = query(seatsRef, where("tripId", "==", tripId), where("seatNumber", "in", chunk));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => seatDocs.push(docSnap));
  }

  if (seatDocs.length !== seatLabels.length) {
    throw new Error("Some seats are missing from inventory.");
  }

  return seatDocs.map((docSnap) => docSnap.ref);
};

export const normalizeBooking = (booking = {}) => {
  const isFlight = booking.type === "flight" || booking.bookingType === "flight";
  const isTrain  = booking.type === "train"  || booking.bookingType === "train";

  const seats = getSeatLabels(booking);
  const total = booking.amount ?? booking.total ?? booking.payment?.total ?? 0;

  // Flight-specific field extraction
  const fd = booking.flightDetails || {};
  const flightFrom = booking.from || booking.depCode || fd.depCode || "";
  const flightTo   = booking.to   || booking.arrCode || fd.arrCode || "";
  const flightTime = booking.depTime || fd.dep || booking.time || "";
  const flightOperator = booking.flightDetails?.airline || booking.airline || "";
  const flightSeatInfo = booking.seatInfo ||
    (isFlight ? `${booking.searchParams?.cabinClass || booking.cabinClass || "Economy"} · ${booking.searchParams?.adults || 1} Pax` : "");

  return {
    ...booking,
    bookingId: booking.bookingId || booking.id,
    type: booking.type || "bus",
    bookingType: booking.bookingType || booking.type || "bus",
    from: isFlight ? flightFrom : (booking.from || booking.route?.from || ""),
    to:   isFlight ? flightTo   : (booking.to   || booking.route?.to   || ""),
    date: booking.journeyDate || booking.date || booking.departureDate || booking.tripDate || "",
    time: isFlight ? flightTime : (booking.time || booking.departureTime || ""),
    operator: isFlight ? flightOperator : (booking.operator || booking.operatorName || ""),
    seats,
    seatInfo: isFlight ? flightSeatInfo : (booking.seatInfo || (seats.length ? `Seats ${seats.join(", ")}` : "")),
    amount: total,
    total,
    price: booking.price ?? total,
    status: booking.status || "confirmed",
    pnr: booking.pnr || "",
    payment: booking.payment || {
      ticketPrice: booking.pricing?.baseFare || booking.baseFare || 0,
      serviceFee: booking.pricing?.convenienceFee || booking.pricing?.platformFee || booking.serviceFee || 0,
      gst: booking.pricing?.gst || booking.gst || 0,
      discount: booking.pricing?.discount || booking.discount || 0,
      total: total,
    },
  };
};

export const createBooking = async (bookingData) => {
  try {
    const bookingsRef = collection(db, "bookings");
    if (!bookingData?.userId) throw new Error("User is required to create a booking.");
    if (!bookingData?.tripId) throw new Error("Trip is required to create a booking.");
    if (!Array.isArray(bookingData.passengers) || bookingData.passengers.length === 0) {
      throw new Error("At least one passenger is required.");
    }
    
    // Use atomic transaction to ensure seats are still available
    const seatCollectionName = getSeatCollectionName(bookingData);
    const seatLabels = getSeatLabels(bookingData);
    let seatDocRefs = [];
    
    if (bookingData.tripId && seatLabels.length > 0) {
      seatDocRefs = await getSeatDocumentRefs(bookingData.tripId, seatLabels, seatCollectionName);
    }

    // Prepare new document refs
    const bookingDocRef = doc(bookingsRef);
    const canonicalBooking = normalizeBooking({
      ...bookingData,
      bookingId: bookingData.bookingId || bookingDocRef.id,
      pnr: bookingData.pnr || generatePublicId("PNR"),
      operatorId: bookingData.operatorId || null,
      operatorName: bookingData.operator || bookingData.operatorName || null,
      category: bookingData.category || "bus",
      seatCollection: seatCollectionName,
      seats: seatLabels,
      amount: bookingData.amount ?? bookingData.pricing?.total ?? bookingData.payment?.total ?? bookingData.total ?? 0,
      status: "confirmed",
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });


    await runTransaction(db, async (transaction) => {
      // 1. READ ALL SEATS FIRST
      const seatReads = [];
      for (const ref of seatDocRefs) {
        seatReads.push(await transaction.get(ref));
      }

      // 2. VALIDATE SEATS
      const now = Date.now();
      const isTripSeatBooking = seatCollectionName === "tripSeats";
      seatReads.forEach((docSnap) => {
        validateSeatForBooking(docSnap.data(), {
          userId: bookingData.userId,
          isTripSeatBooking,
          fromOrder: bookingData.fromOrder || 0,
          toOrder: bookingData.toOrder || 0,
          now,
        });
      });

      // 3. WRITE OPERATIONS
      transaction.set(bookingDocRef, {
        ...canonicalBooking,
        paymentStatus: "paid",
      });

      for (const docSnap of seatReads) {
        const seat = docSnap.data();
        const updatePayload = {
          status: "booked",
          bookingId: bookingDocRef.id,
          userId: bookingData.userId,
          lockedBy: null,
          expiresAt: null,
          lockedSegment: null,
        };

        if (seatCollectionName === "tripSeats") {
          updatePayload.bookedSegments = [
            ...(seat.bookedSegments || []),
            {
              fromOrder: bookingData.fromOrder || 0,
              toOrder: bookingData.toOrder || 0,
              bookingId: bookingDocRef.id,
            },
          ];
        }

        transaction.update(docSnap.ref, updatePayload);
      }
    });

    // Dispatch background notifications
    notifyBookingSuccess(canonicalBooking, bookingDocRef.id).catch(err => console.error("Notification failed:", err));

    return { id: bookingDocRef.id, ...canonicalBooking };
  } catch (error) {
    console.error("Error creating booking:", error);
    throw error;
  }
};

export const getUserBookings = async (userId) => {
  try {
    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push(normalizeBooking({ id: doc.id, ...doc.data() }));
    });
    // Sort by createdAt descending
    return bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    throw error;
  }
};

export const subscribeUserBookings = (userId, onNext, onError) => {
  if (!userId) {
    onNext([]);
    return () => {};
  }

  const bookingsRef = collection(db, "bookings");
  const q = query(bookingsRef, where("userId", "==", userId));
  return onSnapshot(
    q,
    (querySnapshot) => {
      const bookings = [];
      querySnapshot.forEach((doc) => {
        bookings.push(normalizeBooking({ id: doc.id, ...doc.data() }));
      });
      bookings.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      onNext(bookings);
    },
    onError
  );
};

export const getBookingDetails = async (bookingId) => {
  try {
    const bookingRef = doc(db, "bookings", bookingId);
    const bookingSnap = await getDoc(bookingRef);
    if (bookingSnap.exists()) {
      return normalizeBooking({ id: bookingSnap.id, ...bookingSnap.data() });
    }
    return null;
  } catch (error) {
    console.error("Error fetching booking details:", error);
    throw error;
  }
};

export const cancelBooking = async (bookingId) => {
  try {
    const bookingRef = doc(db, "bookings", bookingId);
    let cancelledBookingData = null;
    
    await runTransaction(db, async (transaction) => {
      const bookingSnap = await transaction.get(bookingRef);
      if (!bookingSnap.exists()) {
        throw new Error("Booking not found");
      }
      
      const bookingData = bookingSnap.data();
      cancelledBookingData = { id: bookingId, ...bookingData };
      if (bookingData.status === "cancelled") {
        throw new Error("Booking is already cancelled.");
      }

      let seatDocRefs = [];
      const seatLabels = getSeatLabels(bookingData);
      const seatCollectionName = getSeatCollectionName(bookingData);
      if (bookingData.tripId && seatLabels.length > 0) {
        seatDocRefs = await getSeatDocumentRefs(bookingData.tripId, seatLabels, seatCollectionName);
      }

      // 1. Read Seats
      const seatReads = [];
      for (const ref of seatDocRefs) {
        seatReads.push(await transaction.get(ref));
      }

      // 2. Write operations
      transaction.update(bookingRef, {
        status: "cancelled",
        updatedAt: nowIso()
      });

      for (const docSnap of seatReads) {
        const seat = docSnap.data();
        if (seatCollectionName === "tripSeats") {
          const updatedSegments = (seat.bookedSegments || []).filter(seg => seg.bookingId !== bookingId);
          if (updatedSegments.length === seat.bookedSegments?.length) continue;

          const updatePayload = {
            bookedSegments: updatedSegments,
            updatedAt: nowIso(),
            bookingId: null,
            userId: null,
            lockedBy: null,
            expiresAt: null,
            lockedSegment: null,
          };

          if (updatedSegments.length === 0) {
            updatePayload.status = "available";
          } else {
            updatePayload.status = "booked";
          }

          transaction.update(docSnap.ref, updatePayload);
        } else {
          if (seat.status === "booked") {
            transaction.update(docSnap.ref, {
              status: "available",
              bookingId: null,
              userId: null,
              lockedBy: null,
              expiresAt: null,
              lockedSegment: null,
            });
          }
        }
      }
    });

    // Dispatch background notifications
    notifyBookingCancellation(cancelledBookingData, bookingId).catch(err => console.error("Notification failed:", err));

    return true;
  } catch (error) {
    console.error("Error cancelling booking:", error);
    throw error;
  }
};

export const simulatePayment = async (amount, method) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: "TXN" + Math.floor(Math.random() * 1000000000),
        amount,
        method,
        timestamp: new Date().toISOString()
      });
    }, 2000);
  });
};

// Demo payment processor (no real third-party payment integration)
export const processDemoPayment = async (amount, userInfo) => {
  return new Promise((resolve) => {
    console.info("Processing demo payment for", amount, userInfo);
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: "DEMO" + Math.floor(Math.random() * 1000000000),
        method: "demo",
        timestamp: new Date().toISOString(),
      });
    }, 1200);
  });
};

export const createPaymentRecord = async (paymentData) => {
  try {
    const paymentsRef = collection(db, "payments");
    const docRef = await addDoc(paymentsRef, {
      ...paymentData,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating payment record:", error);
    throw error;
  }
};

export const lockSeats = async (tripId, seatLabels, userId) => {
  if (!userId) {
    throw new Error("Unable to lock seats: missing user identifier.");
  }

  try {
    const seatsRef = collection(db, "seats");
    const chunks = chunkArray(seatLabels, 10);
    const seatDocs = [];

    for (const chunk of chunks) {
      const q = query(seatsRef, where("tripId", "==", tripId), where("seatNumber", "in", chunk));
      const snap = await getDocs(q);
      snap.forEach((docSnap) => seatDocs.push(docSnap));
    }

    if (seatDocs.length !== seatLabels.length) {
      throw new Error("One or more seats could not be found.");
    }

    const seatDocRefs = seatDocs.map(d => d.ref);

    await runTransaction(db, async (transaction) => {
      // 1. Read all
      const reads = [];
      for (const ref of seatDocRefs) {
        reads.push(await transaction.get(ref));
      }

      const now = Date.now();
      
      // 2. Validate
      reads.forEach(docSnap => {
        const seat = docSnap.data();
        const expiresMs = parseExpiresAt(seat.expiresAt);
        if (seat.status === "booked") {
          throw new Error(`Seat ${seat.seatNumber} is already booked.`);
        }
        if (seat.status === "locked" && seat.lockedBy !== userId && expiresMs > now) {
          throw new Error(`Seat ${seat.seatNumber} is temporarily locked by someone else.`);
        }
      });

      // 3. Write (Lock for 5 mins)
      const expiresAt = now + 5 * 60 * 1000;
      reads.forEach(docSnap => {
        transaction.update(docSnap.ref, { 
          status: "locked",
          lockedBy: userId, 
          expiresAt 
        });
      });
    });
    return true;
  } catch (error) {
    console.error("Error locking seats:", error);
    throw error;
  }
};

export const getPlatformFees = async () => {
  try {
    const docRef = doc(db, "platformSettings", "global");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data();
    }
    return { busServiceFee: 40, trainServiceFee: 40, flightServiceFee: 300, gstRate: 0 };
  } catch (err) {
    return { busServiceFee: 40, trainServiceFee: 40, flightServiceFee: 300, gstRate: 0 };
  }
};
