import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle2, Copy, Check } from "lucide-react";
import ConfirmationCard from "../components/booking/ConfirmationCard";
import TicketCard from "../components/booking/TicketCard";
import PassengerList from "../components/booking/PassengerList";
import InfoNotice from "../components/booking/InfoNotice";
import ActionButtons from "../components/booking/ActionButtons";

export default function TrainConfirmation() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const sBooking = state?.booking || {};
  const train = state?.train || sBooking.trainDetails || {};
  const searchParams = state?.searchParams || sBooking.searchParams || {};
  const rawPassengers = state?.passengers || sBooking.passengers || [];
  const total = state?.total || sBooking.total || sBooking.amount || 0;
  const passedBus = state?.bus || sBooking.busDetails;
  const passedRoute = state?.route || sBooking.route;
  const passedSeats = state?.selectedSeats || sBooking.selectedSeats || sBooking.seats;
  const passedBookingId = state?.bookingId || sBooking.bookingId;
  const passedPnr = state?.pnr || sBooking.pnr;
  const selectedClass = state?.selectedClass || { 
    label: sBooking.cabinClass || sBooking.searchParams?.cabinClass || "AC 3 Tier", 
    type: sBooking.cabinClass || "3A" 
  };

  // Adapt train data to bus shape for shared components
  const bus = passedBus || {
    name: train?.name || "Rajdhani Express",
    logo: "🚆",
    rating: 4.5,
    type: `${selectedClass?.label || "AC 3 Tier"} (${selectedClass?.type || "3A"})`,
    departure: { time: train?.depTime || "06:20 AM", location: train?.depCity || "New Delhi" },
    arrival: { time: train?.arrTime || "06:35 PM", location: train?.arrCity || "Mumbai CSMT" },
    duration: train?.duration || "12h 15m",
  };

  const route = passedRoute || {
    from: train?.depCode || "NDLS",
    to: train?.arrCode || "CSTM",
    date: searchParams?.date || "25 May, 2025",
    day: searchParams?.day || "",
    travelers: rawPassengers?.length || 1,
  };

  const passengers = rawPassengers && rawPassengers.length > 0
    ? rawPassengers
    : [{ name: "Rahul Sharma", gender: "male", age: "28" }];

  const selectedSeats = passedSeats || passengers.map((p, i) => ({
    id: i, label: p.berth || `${selectedClass?.type || "3A"}-${i + 1}`, price: selectedClass?.price || 1450,
  }));

  const stableSeed = (state?.key || "DIRECT").replace(/[^a-z0-9]/gi, "").toUpperCase().padEnd(8, "0");
  const fallbackIds = {
    bookingId: `GY25T${stableSeed.slice(0, 5)}`,
    pnr: `TR${stableSeed.slice(0, 6)}`,
  };
  const bookingId = passedBookingId || fallbackIds.bookingId;
  const pnr = passedPnr || fallbackIds.pnr;

  const ticket = {
    mode: "Train",
    bookingId,
    pnr,
    operator: bus.name,
    vehicleType: bus.type,
    route,
    departure: bus.departure,
    arrival: bus.arrival,
    duration: bus.duration,
    passengers,
    seats: selectedSeats,
    fare: {
      baseFare: selectedSeats.reduce((sum, seat) => sum + Number(seat.price || 0), 0),
      total: total || selectedSeats.reduce((sum, seat) => sum + Number(seat.price || 0), 0),
    },
    contact: state?.contact || sBooking.contact || {},
  };

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${bookingId} | PNR: ${pnr}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/60 via-surface to-surface">
      

      {/* Success Section */}
      <div className="bg-gradient-to-b from-green-50 to-transparent">
        <div className="max-w-5xl mx-auto px-4 md:px-6 pt-8 md:pt-12 pb-2">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-20 h-20 md:w-[88px] md:h-[88px] rounded-full bg-green-100 flex items-center justify-center animate-success-pop">
                <CheckCircle2 size={44} className="text-green-500 md:w-[52px] md:h-[52px]" strokeWidth={2.2} />
              </div>
              <div className="absolute inset-0 rounded-full border-2 border-green-300/40 animate-ping-slow" />
            </div>
          </div>
          <h1 className="text-center text-2xl md:text-[28px] font-extrabold text-green-800 mb-1.5 tracking-tight">Booking Confirmed!</h1>
          <p className="text-center text-sm text-gray-500 font-medium mb-6">Thank you for choosing GoYatri.</p>
          <div className="max-w-sm mx-auto mb-6">
            <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.07)] border border-gray-100 px-5 py-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 font-medium mb-1">Your Booking ID</p>
                <p className="text-lg font-extrabold text-green-600 tracking-wider leading-tight">{bookingId}</p>
                <p className="text-xs text-gray-500 mt-0.5 font-medium">PNR: <span className="font-bold text-gray-700">{pnr}</span></p>
              </div>
              <button onClick={handleCopy} className="p-2.5 rounded-xl bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-300 transition-all group" title="Copy Booking ID">
                {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} className="text-gray-400 group-hover:text-green-600 transition-colors" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-8 md:pb-12">
        <div className="flex flex-col lg:flex-row gap-4 md:gap-5 mb-4 md:mb-5">
          <div className="flex-1 min-w-0">
            <ConfirmationCard bus={bus} route={route} selectedSeats={selectedSeats} passengers={passengers} contact={ticket.contact} />
          </div>
          <div className="lg:w-80 shrink-0">
            <TicketCard value={bookingId} />
          </div>
        </div>

        <div className="mb-4 md:mb-5">
          <PassengerList passengers={passengers} selectedSeats={selectedSeats} />
        </div>

        <div className="mb-5 md:mb-6">
          <InfoNotice />
        </div>

        <div className="mb-5 md:mb-6">
          <ActionButtons ticket={ticket} />
        </div>

        <div className="hidden md:block">
          <button onClick={() => navigate("/")} className="w-full max-w-md mx-auto block py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-[15px] rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all">
            Back to Home
          </button>
        </div>
      </div>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 py-3">
        <button onClick={() => navigate("/")} className="w-full py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-[15px] rounded-xl shadow-md shadow-primary/25 active:scale-[0.98] transition-all">
          Back to Home
        </button>
      </div>

      <div className="md:hidden h-20" />

      <style>{`
        @keyframes success-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.1); } 100% { transform: scale(1); opacity: 1; } }
        .animate-success-pop { animation: success-pop 0.5s ease-out; }
        @keyframes ping-slow { 0% { transform: scale(1); opacity: 0.5; } 100% { transform: scale(1.5); opacity: 0; } }
        .animate-ping-slow { animation: ping-slow 2s ease-out infinite; }
      `}</style>
    </div>
  );
}
