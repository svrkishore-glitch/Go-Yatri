/**
 * Email Service
 * Handles sending automated emails for bookings, cancellations, etc.
 * Uses EmailJS REST API (Zero dependency)
 */

import toast from "react-hot-toast";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID_BOOKING = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_BOOKING || "";
const EMAILJS_TEMPLATE_ID_CANCEL = import.meta.env.VITE_EMAILJS_TEMPLATE_ID_CANCEL || "";
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "";

/**
 * Send an email via EmailJS REST API
 */
async function sendEmail(templateId, templateParams) {
  if (!EMAILJS_SERVICE_ID || !EMAILJS_PUBLIC_KEY || !templateId) {
    return false;
  }
  try {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: templateId,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: templateParams,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error(`EmailJS Error Response: ${errorData}`);
      toast.error(`Email Failed: ${errorData}`);
      throw new Error(`EmailJS Error: ${errorData}`);
    }

    console.log("Email sent successfully!");
    toast.success("Confirmation email sent successfully!");
    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    toast.error("Network or setup error while sending email.");
    return false;
  }
}

/**
 * Send Booking Confirmation Email
 */
export async function sendBookingEmail(userData, bookingData) {
  const type = bookingData.category || bookingData.type || 'bus';
  let transportIcon = "🚌";
  let transportType = "Bus";
  let operatorName = bookingData.operatorName || bookingData.operator || bookingData.busName || "GoYatri Partner";

  if (type === 'flight' || bookingData.airline) {
    transportIcon = "✈️";
    transportType = "Flight";
    if (operatorName === "GoYatri Partner") operatorName = bookingData.airline || "GoYatri Airlines";
  } else if (type === 'train' || bookingData.trainName) {
    transportIcon = "🚆";
    transportType = "Train";
    if (operatorName === "GoYatri Partner") operatorName = bookingData.trainName || "Indian Railways";
  }

  const seatsArray = bookingData.seats || bookingData.selectedSeats || [];
  const seatsStr = Array.isArray(seatsArray) ? seatsArray.join(", ") : seatsArray;
  const totalAmt = bookingData.amount || bookingData.totalAmount || bookingData.total || bookingData.price || 0;
  const bookingIdStr = bookingData.pnr || bookingData.bookingId || bookingData.id || "N/A";

  const params = {
    to_name: userData.name || "Traveler",
    to_email: userData.email,
    booking_id: typeof bookingIdStr === 'string' ? bookingIdStr.substring(0, 8).toUpperCase() : bookingIdStr,
    from_city: bookingData.from || bookingData.source || "N/A",
    to_city: bookingData.to || bookingData.destination || "N/A",
    travel_date: bookingData.date || bookingData.travelDate || "N/A",
    transport_icon: transportIcon,
    transport_type: transportType,
    operator_name: operatorName,
    seats: seatsStr || "N/A",
    total_amount: `₹${totalAmt}`,
  };

  return sendEmail(EMAILJS_TEMPLATE_ID_BOOKING, params);
}

/**
 * Send Cancellation Confirmation Email
 */
export async function sendCancellationEmail(userData, bookingData) {
  const type = bookingData.category || bookingData.type || 'bus';
  let transportIcon = "🚌";
  let transportType = "Bus";
  
  if (type === 'flight' || bookingData.airline) {
    transportIcon = "✈️";
    transportType = "Flight";
  } else if (type === 'train' || bookingData.trainName) {
    transportIcon = "🚆";
    transportType = "Train";
  }

  const totalAmt = bookingData.amount || bookingData.totalAmount || bookingData.total || bookingData.price || 0;
  const bookingIdStr = bookingData.pnr || bookingData.bookingId || bookingData.id || "N/A";

  const params = {
    to_name: userData.name || "Traveler",
    to_email: userData.email,
    booking_id: typeof bookingIdStr === 'string' ? bookingIdStr.substring(0, 8).toUpperCase() : bookingIdStr,
    from_city: bookingData.from || bookingData.source || "N/A",
    to_city: bookingData.to || bookingData.destination || "N/A",
    transport_icon: transportIcon,
    transport_type: transportType,
    refund_amount: `₹${totalAmt}`,
  };

  return sendEmail(EMAILJS_TEMPLATE_ID_CANCEL, params);
}
