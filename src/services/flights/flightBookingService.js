/**
 * flightBookingService.js
 * Creates flight bookings in the unified Firestore "bookings" collection.
 * Compatible with the existing booking system (MyBookings, Notifications, etc.)
 */

import { collection, addDoc, doc, getDoc, getDocs, query, where, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";
import { notifyBookingSuccess } from "../notificationService";

const nowIso = () => new Date().toISOString();

const generateBookingId = () =>
  "GYF" + Math.random().toString(36).substring(2, 9).toUpperCase();

const generatePNR = () =>
  "FL" + Math.random().toString(36).substring(2, 8).toUpperCase();

/**
 * Normalize a raw Firestore flight booking → standard shape
 */
export const normalizeFlightBooking = (booking = {}) => {
  const p = booking.payment || {};
  return {
    ...booking,
    bookingId: booking.bookingId || booking.id,
    type: "flight",
    bookingType: "flight",
    from: booking.from || booking.depCode || "",
    to: booking.to || booking.arrCode || "",
    date: booking.journeyDate || booking.date || "",
    time: booking.depTime || booking.time || "",
    amount: p.total ?? booking.amount ?? booking.total ?? 0,
    total: p.total ?? booking.amount ?? booking.total ?? 0,
    status: booking.status || "confirmed",
    paymentStatus: booking.paymentStatus || "paid",
  };
};

/**
 * Create a flight booking in Firestore
 */
export const createFlightBooking = async ({
  userId,
  flight,
  passengers,
  cabinClass,
  payment,
  searchParams,
  contact,
}) => {
  if (!userId) throw new Error("User is required for booking.");
  if (!flight) throw new Error("Flight details are required.");
  if (!passengers || passengers.length === 0) throw new Error("Passenger details required.");

  const bookingId = generateBookingId();
  const pnr = generatePNR();

  const bookingDoc = {
    // Unified fields
    bookingId,
    pnr,
    type: "flight",
    bookingType: "flight",
    category: "flight",
    userId,
    status: "confirmed",
    paymentStatus: "paid",
    createdAt: nowIso(),
    updatedAt: nowIso(),

    // Route
    from: flight.depCode,
    to: flight.arrCode,
    fromFull: flight.depFull,
    toFull: flight.arrFull,
    depCode: flight.depCode,
    arrCode: flight.arrCode,
    depTime: flight.dep,
    arrTime: flight.arr,
    journeyDate: searchParams?.date || "",
    cabinClass,

    // Flight details
    flightDetails: {
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      airlineCode: flight.airlineCode,
      airlineLogo: flight.logo,
      dep: flight.dep,
      arr: flight.arr,
      depCode: flight.depCode,
      arrCode: flight.arrCode,
      depFull: flight.depFull,
      arrFull: flight.arrFull,
      depTerminal: flight.depTerminal || "",
      arrTerminal: flight.arrTerminal || "",
      dur: flight.dur,
      durationMins: flight.durationMins,
      stops: flight.stops,
      stopCount: flight.stopCount || 0,
      aircraft: flight.aircraft || "",
      baggage: flight.baggage,
      meal: flight.meal,
      refund: flight.refund,
    },

    // Contact Details
    contact: contact || {},

    // Passengers
    passengers: passengers.map((p, i) => ({
      id: i + 1,
      title: p.title || "Mr",
      firstName: p.firstName,
      lastName: p.lastName,
      fullName: `${p.title || "Mr"} ${p.firstName} ${p.lastName}`.trim(),
      gender: p.gender,
      dob: p.dob || "",
      nationality: p.nationality || "Indian",
      idType: p.idType || "Aadhaar Card",
      idNumber: p.idNumber || "",
      passengerType: p.passengerType || "adult",
      email: p.email || "",
      phone: p.phone || "",
    })),

    // Payment
    payment: {
      baseFare: payment.baseFare || 0,
      taxes: payment.taxes || 0,
      gst: payment.gst || 0,
      fuelSurcharge: payment.fuelSurcharge || 0,
      convenienceFee: payment.convenienceFee || 0,
      discount: payment.discount || 0,
      couponCode: payment.couponCode || "",
      total: payment.total || 0,
      method: payment.method || "demo",
      transactionId: payment.transactionId || "",
      paidAt: nowIso(),
    },

    // Search context
    searchParams: {
      adults: searchParams?.adults || 1,
      children: searchParams?.children || 0,
      infants: searchParams?.infants || 0,
      cabinClass: searchParams?.cabinClass || "Economy",
      date: searchParams?.date || "",
    },

    // Compatibility with existing system
    seatInfo: `${passengers.length} Passenger${passengers.length > 1 ? "s" : ""} · ${cabinClass}`,
    seats: passengers.map((_, i) => `${i + 1}A`),
    amount: payment.total || 0,
    total: payment.total || 0,
  };

  const bookingsRef = collection(db, "bookings");
  const docRef = await addDoc(bookingsRef, { ...bookingDoc, paymentStatus: "paid" });

  // Trigger notification (background)
  notifyBookingSuccess(
    { ...bookingDoc, from: bookingDoc.from, to: bookingDoc.to, userId },
    docRef.id
  ).catch((e) => console.error("Notification failed:", e));

  return { id: docRef.id, ...bookingDoc };
};

/**
 * Get a specific flight booking
 */
export const getFlightBooking = async (bookingId) => {
  const q = query(
    collection(db, "bookings"),
    where("bookingId", "==", bookingId)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return normalizeFlightBooking({ id: d.id, ...d.data() });
};

/**
 * Demo payment processor — returns success after delay
 */
export const processDemoPayment = async (amount, method = "upi") => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: "TXN" + Math.floor(Math.random() * 1e9),
        method,
        amount,
        timestamp: new Date().toISOString(),
      });
    }, 1500);
  });
};
