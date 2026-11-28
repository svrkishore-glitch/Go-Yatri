/**
 * unifiedPricingService.js
 * Centralized logic for calculating fares, GST, and convenience fees across Bus, Flight, and Train.
 */
import { getPlatformFees } from "./bookingService";

/**
 * Standard GST calculation
 * @param {number} amount - The amount to calculate GST on (usually service fee)
 * @param {number} rate - GST percentage (e.g., 18)
 */
export const calculateGST = (amount, rate) => {
  return Math.round((amount * (rate || 0)) / 100);
};

/**
 * Fetch and calculate all price components for a booking
 */
export const resolveBookingPricing = async (category, baseFare, passengerCount = 1) => {
  const fees = await getPlatformFees();
  if (!fees) throw new Error("Could not fetch platform configuration.");

  let serviceFee = 0;
  switch (category.toLowerCase()) {
    case "bus":
      serviceFee = fees.busServiceFee || 40;
      break;
    case "flight":
      serviceFee = fees.flightServiceFee || 50;
      break;
    case "train":
      serviceFee = fees.trainServiceFee || 30;
      break;
    default:
      serviceFee = 40;
  }

  // Some fees might be per passenger (like flights/trains in some models)
  // For GoYatri, we'll keep it flat as per current admin settings, 
  // but we can easily toggle this logic here.
  const platformFee = serviceFee; 
  const gst = calculateGST(baseFare, fees.gstRate);
  const total = baseFare + platformFee + gst;

  return {
    baseFare,
    platformFee,
    gst,
    gstRate: fees.gstRate,
    total,
    currency: "INR"
  };
};

/**
 * Format currency
 */
export const formatPrice = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};
