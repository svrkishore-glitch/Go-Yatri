/**
 * pricingService.js
 * Unified fare breakdown, GST calculation, and pricing utilities for flights.
 */

const GST_RATES = {
  Economy: 0.05,        // 5% GST on air tickets below ₹10,000
  "Premium Economy": 0.12,
  Business: 0.12,
  First: 0.12,
};

const CONVENIENCE_FEE_PER_PAX = 49;
const FUEL_SURCHARGE_PERCENT = 0.08;

/**
 * Calculate the complete fare breakdown
 */
export const calculateFareBreakdown = ({
  basePrice,
  adults = 1,
  children = 0,
  infants = 0,
  cabinClass = "Economy",
  discount = 0,
}) => {
  const adultFare = basePrice;
  const childFare = Math.round(basePrice * 0.75);
  const infantFare = Math.round(basePrice * 0.1);

  const ticketSubtotal =
    adultFare * adults + childFare * children + infantFare * infants;

  const fuelSurcharge = Math.round(ticketSubtotal * FUEL_SURCHARGE_PERCENT);
  const gstRate = GST_RATES[cabinClass] ?? 0.05;
  const gst = Math.round(ticketSubtotal * gstRate);
  const convenienceFee = CONVENIENCE_FEE_PER_PAX * (adults + children + infants);

  const totalBeforeDiscount = ticketSubtotal + fuelSurcharge + gst + convenienceFee;
  const totalAfterDiscount = Math.max(0, totalBeforeDiscount - discount);

  return {
    adultFare,
    childFare,
    infantFare,
    adults,
    children,
    infants,
    ticketSubtotal,
    fuelSurcharge,
    gst,
    gstRate,
    convenienceFee,
    discount,
    totalBeforeDiscount,
    total: totalAfterDiscount,
    savings: discount,
  };
};

/**
 * Get price for a given cabin class from a flight object
 */
export const getPriceForClass = (flight, cabinClass) => {
  if (!flight) return 0;
  switch (cabinClass) {
    case "Business":        return flight.biz || 0;
    case "Premium Economy": return flight.prem || 0;
    case "First":           return (flight.biz || 0) * 1.6;
    default:                return flight.eco || 0;
  }
};

/**
 * Format amount as INR
 */
export const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Available coupon codes
 */
export const COUPONS = [
  { code: "WELCOME50", type: "percent", discount: 50, maxDiscount: 300, minAmount: 500, description: "50% off up to ₹300" },
  { code: "FESTIVE200", type: "flat", discount: 200, minAmount: 1500, description: "Flat ₹200 off" },
  { code: "FLIGHT100", type: "flat", discount: 100, minAmount: 999, description: "₹100 off on flights" },
  { code: "FIRSTFLY", type: "percent", discount: 10, maxDiscount: 500, minAmount: 2000, description: "10% off up to ₹500" },
];

export const validateCoupon = (code, baseAmount) => {
  const coupon = COUPONS.find(
    (c) => c.code.toLowerCase() === code.trim().toLowerCase()
  );
  if (!coupon) return { valid: false, error: "Invalid coupon code." };
  if (baseAmount < coupon.minAmount)
    return { valid: false, error: `Minimum booking amount ₹${coupon.minAmount} required.` };

  let discountAmount =
    coupon.type === "percent"
      ? Math.min(
          Math.round((baseAmount * coupon.discount) / 100),
          coupon.maxDiscount ?? Infinity
        )
      : coupon.discount;

  return { valid: true, coupon: { ...coupon, discountAmount } };
};
