import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, CheckCircle2, Copy, Check } from "lucide-react";
import toast from "react-hot-toast";


import ConfirmationCard from "../components/booking/ConfirmationCard";
import TicketCard from "../components/booking/TicketCard";
import PassengerList from "../components/booking/PassengerList";
import InfoNotice from "../components/booking/InfoNotice";
import ActionButtons from "../components/booking/ActionButtons";

export default function BookingSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;
  const bus = location.state?.bus || booking?.bus;
  const route = location.state?.route || booking?.route;
  const selectedSeats = location.state?.selectedSeats || booking?.selectedSeats || booking?.seats || [];
  const passengers = location.state?.passengers || booking?.passengers || [];

  const bookingId = booking?.bookingId || booking?.id;
  const pnr = booking?.pnr;
  const ticket = booking && bus && route ? {
    mode: booking.type === "train" ? "Train" : booking.type === "flight" ? "Flight" : "Bus",
    bookingId,
    pnr,
    operator: bus.name || booking.operator || booking.operatorName,
    vehicleType: bus.type || booking.vehicleType,
    route,
    departure: bus.departure,
    arrival: bus.arrival,
    duration: bus.duration,
    passengers,
    seats: selectedSeats,
    fare: {
      baseFare: booking.payment?.ticketPrice || booking.amount || booking.total,
      convenienceFee: booking.payment?.serviceFee,
      discount: location.state?.discount || booking.payment?.discount,
      total: location.state?.total || booking.payment?.total || booking.amount || booking.total,
    },
    contact: location.state?.contact || booking.contact || {},
  } : null;

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${bookingId} | PNR: ${pnr}`);
      setCopied(true);
      toast.success("Booking ID & PNR copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  if (!booking || !bus || !route) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 max-w-md text-center">
          <AlertCircle size={40} className="text-primary mx-auto mb-3" />
          <h1 className="text-xl font-extrabold text-gray-900 mb-2">Booking details unavailable</h1>
          <p className="text-sm text-gray-500 mb-6">Open your confirmed ticket from My Bookings.</p>
          <button
            onClick={() => navigate("/bookings")}
            className="px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl"
          >
            Go to My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/60 via-surface to-surface">
     
    

      {/* ===== SUCCESS SECTION ===== */}
      <div className="bg-gradient-to-b from-green-50 to-transparent">
        <div className="max-w-5xl mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-2">
          {/* Success icon */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-20 h-20 md:w-[88px] md:h-[88px] rounded-full bg-green-100 flex items-center justify-center animate-success-pop">
                <CheckCircle2
                  size={44}
                  className="text-green-500 md:w-[52px] md:h-[52px]"
                  strokeWidth={2.2}
                />
              </div>
              {/* Subtle ring animation */}
              <div className="absolute inset-0 rounded-full border-2 border-green-300/40 animate-ping-slow" />
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-center text-2xl md:text-[28px] font-extrabold text-green-800 mb-1.5 tracking-tight">
            Booking Confirmed!
          </h1>
          <p className="text-center text-sm text-gray-500 font-medium mb-6">
            Thank you for choosing GoYatri.
          </p>

          {/* Booking ID Card */}
          <div className="max-w-sm mx-auto mb-6">
            <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.07)] border border-gray-100 px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 font-medium mb-1">Your Booking ID</p>
                <p className="text-lg font-extrabold text-green-600 tracking-wider leading-tight">
                  {bookingId}
                </p>
                <p className="text-xs text-gray-500 mt-0.5 font-medium">
                  PNR: <span className="font-bold text-gray-700">{pnr}</span>
                </p>
              </div>
              <button
                onClick={handleCopy}
                className="p-2.5 rounded-xl bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-300 transition-all duration-200 group"
                title="Copy Booking ID"
              >
                {copied ? (
                  <Check size={18} className="text-green-500" />
                ) : (
                  <Copy size={18} className="text-gray-400 group-hover:text-green-600 transition-colors" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-8 md:pb-12">
        {/* Two-column on desktop, stacked on mobile */}
        <div className="flex flex-col lg:flex-row gap-4 md:gap-5 mb-4 md:mb-5">
          {/* LEFT: Trip Details */}
          <div className="flex-1 min-w-0">
            <ConfirmationCard
              bus={bus}
              route={route}
              selectedSeats={selectedSeats}
              passengers={passengers}
              contact={ticket?.contact || location.state?.contact || booking?.contact}
            />
          </div>

          {/* RIGHT: E-Ticket */}
          <div className="lg:w-80 shrink-0">
            <TicketCard />
          </div>
        </div>

        {/* Passenger Details */}
        <div className="mb-4 md:mb-5">
          <PassengerList passengers={passengers} selectedSeats={selectedSeats} />
        </div>

        {/* Info Notice */}
        <div className="mb-5 md:mb-6">
          <InfoNotice />
        </div>

        {/* Action Buttons */}
        <div className="mb-5 md:mb-6">
          <ActionButtons ticket={ticket} />
        </div>

        {/* Back to Home CTA — desktop (not sticky) */}
        <div className="hidden md:block">
          <button
            onClick={() => navigate("/")}
            className="w-full max-w-md mx-auto block py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-[15px] rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
          >
            Back to Home
          </button>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 py-3">
        <button
          onClick={() => navigate("/")}
          className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-[15px] rounded-xl shadow-md shadow-primary/25 active:scale-[0.98] transition-all duration-150"
        >
          Back to Home
        </button>
      </div>

      {/* Bottom spacer for mobile sticky */}
      <div className="md:hidden h-20" />

      <style>{`
        @keyframes success-pop {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-success-pop {
          animation: success-pop 0.5s ease-out;
        }
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-ping-slow {
          animation: ping-slow 2s ease-out infinite;
        }
      `}</style>
    </div>
  );
}
