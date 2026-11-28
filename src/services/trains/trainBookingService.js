/**
 * trainBookingService.js
 * Creates train bookings in the unified Firestore "bookings" collection.
 */

import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";
import { notifyBookingSuccess } from "../notificationService";

const nowIso = () => new Date().toISOString();

const generateBookingId = () => "GYT" + Math.random().toString(36).substring(2, 9).toUpperCase();
const generatePNR = () => Math.floor(1000000000 + Math.random() * 9000000000).toString(); // 10 digit Indian Railways PNR style

/**
 * Create a train booking in Firestore
 */
export const createTrainBooking = async ({
  userId,
  train,
  passengers,
  payment,
  searchParams,
  contact,
}) => {
  if (!userId) throw new Error("User is required for booking.");
  if (!train) throw new Error("Train details are required.");
  if (!passengers || passengers.length === 0) throw new Error("Passenger details required.");

  const bookingId = generateBookingId();
  const pnr = generatePNR();

  const bookingDoc = {
    // Unified fields
    bookingId,
    pnr,
    type: "train",
    bookingType: "train",
    category: "train",
    userId,
    status: "confirmed",
    paymentStatus: "paid",
    createdAt: nowIso(),
    updatedAt: nowIso(),

    // Route
    from: train.depCode,
    to: train.arrCode,
    fromFull: train.fromFull || train.depCode,
    toFull: train.toFull || train.arrCode,
    depCode: train.depCode,
    arrCode: train.arrCode,
    depTime: train.dep,
    arrTime: train.arr,
    journeyDate: searchParams?.date || "",
    cabinClass: searchParams?.cabinClass || "SL",

    // Train specific details
    trainDetails: {
      trainNumber: train.trainNumber,
      trainName: train.trainName,
      dur: train.dur,
      durationMins: train.durationMins,
      quota: searchParams?.quota || "GN",
      boardingPoint: train.depCode,
      droppingPoint: train.arrCode,
    },

    // Contact Details
    contact: contact || {},

    // Passengers
    passengers: passengers.map((p, i) => {
      // Simulate berth allocation
      const berthTypes = ["LB", "MB", "UB", "SL", "SU"];
      const randBerth = berthTypes[Math.floor(Math.random() * berthTypes.length)];
      const seatNo = `S${Math.floor(Math.random() * 10) + 1}-${Math.floor(Math.random() * 72) + 1}`;
      
      return {
        id: i + 1,
        fullName: p.fullName || p.name || "",
        age: p.age || 25,
        gender: p.gender || "Male",
        berthPreference: p.berthPreference || "No Preference",
        nationality: p.nationality || "Indian",
        passengerType: p.passengerType || "adult",
        seat: seatNo,
        berth: randBerth,
        status: "CNF",
      };
    }),

    // Payment
    payment: {
      baseFare: payment.baseFare || 0,
      taxes: payment.taxes || 0,
      gst: payment.gst || 0,
      convenienceFee: payment.convenienceFee || 0,
      discount: payment.discount || 0,
      couponCode: payment.couponCode || "",
      total: payment.total || 0,
      method: payment.method || "demo",
      transactionId: payment.transactionId || "",
      paidAt: nowIso(),
    },

    // Compatibility fields
    operator: "Indian Railways",
    vehicleType: train.trainName || "Express",
    seatInfo: `${passengers.length} Pax · ${searchParams?.cabinClass || "SL"}`,
    seats: [], // Filled below
    amount: payment.total || 0,
    total: payment.total || 0,
  };

  // Populate compatibility seats array
  bookingDoc.seats = bookingDoc.passengers.map(p => p.seat);

  const bookingsRef = collection(db, "bookings");
  const docRef = await addDoc(bookingsRef, bookingDoc);

  // Trigger notification
  notifyBookingSuccess(
    { ...bookingDoc, from: bookingDoc.from, to: bookingDoc.to, userId },
    docRef.id
  ).catch((e) => console.error("Notification failed:", e));

  return { id: docRef.id, ...bookingDoc };
};

export const processTrainDemoPayment = async (amount, method = "upi") => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        transactionId: "TRN" + Math.floor(Math.random() * 1e9),
        method,
        amount,
        timestamp: new Date().toISOString(),
      });
    }, 2000);
  });
};
