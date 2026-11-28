import { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Loader2, ArrowLeft, X, CheckCircle2, Shield, Info, Armchair, Bus as BusIcon } from "lucide-react";
import toast from "react-hot-toast";

import SeatGrid from "../components/bus/SeatGrid";
import { subscribeToTripSeats, lockTripSeats } from "../services/tripService";
import { useAuthStore } from "../store/authStore";
import { formatPrice } from "../services/unifiedPricingService";

const steps = ["Search", "Seats", "Passengers", "Payment", "Confirm"];

function Stepper({ current }) {
  return (
    <div className="flex items-center justify-center px-4 py-3 overflow-x-auto">
      {steps.map((s, i) => {
        const done = i < current, active = i === current;
        return (
          <div key={s} className="flex items-center shrink-0">
            <div className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-[10px] md:text-xs font-bold border-2 transition-all
                ${done ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-primary border-primary text-white" : "bg-white border-gray-200 text-gray-400"}`}>
                {done ? "✓" : i + 1}
              </div>
              <span className={`text-[10px] font-medium whitespace-nowrap ${done ? "text-emerald-500" : active ? "text-primary" : "text-gray-400"}`}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-6 md:w-12 h-0.5 mx-1 mb-4 ${done ? "bg-emerald-400" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function SeatSelection() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  
  const { bus, route = { from: "Origin", to: "Destination", date: "Today" }, fromOrder, toOrder, segment, seatCollection = "seats" } = location.state || {};

  const [dbSeats, setDbSeats] = useState([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLocking, setIsLocking] = useState(false);

  useEffect(() => {
    if (!bus?.id) {
      navigate("/bus");
      return;
    }

    const unsubscribe = subscribeToTripSeats(bus.id, (allSeats) => {
      setDbSeats(allSeats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [bus?.id, navigate]);

  const processedSeats = useMemo(() => {
    if (!fromOrder || !toOrder) return [];

    const now = Date.now();
    return dbSeats.map((s) => {
      // Segment-aware availability check: A seat is ONLY booked if there's an overlapping segment
      const hasBookedConflict = s.bookedSegments?.some(
        (seg) => !(seg.toOrder <= fromOrder || seg.fromOrder >= toOrder)
      );

      const expiresMs = s.expiresAt?.toMillis ? s.expiresAt.toMillis() : Number(s.expiresAt) || 0;
      const isLockedByOther = s.status === "locked" && s.lockedBy !== user?.uid && expiresMs > now;
      
      let status = "available";
      if (hasBookedConflict) status = "booked";
      else if (isLockedByOther) status = "locked";
      
      // If locally selected, it overrides available/locked-by-me status
      if (selectedSeatIds.includes(s.id)) status = "selected";

      return {
        ...s,
        id: s.id,
        label: s.seatNumber,
        price: segment?.price ?? s.price ?? bus.price ?? 0,
        status,
        type: s.seatNumber.includes("1") || s.seatNumber.includes("4") ? "window" : "aisle",
      };
    });
  }, [dbSeats, selectedSeatIds, user?.uid, fromOrder, toOrder, segment?.price, bus?.price]);

  const selectedSeats = useMemo(() => processedSeats.filter(s => s.status === "selected"), [processedSeats]);
  const totalBaseFare = selectedSeats.reduce((sum, s) => sum + Number(s.price || 0), 0);

  const handleSeatSelect = (seat) => {
    if (seat.status === "booked" || seat.status === "locked") {
      toast.error("Seat is already taken.");
      return;
    }

    if (selectedSeatIds.includes(seat.id)) {
      setSelectedSeatIds(prev => prev.filter(id => id !== seat.id));
    } else {
      if (selectedSeatIds.length >= 6) {
        toast.error("Maximum 6 seats allowed.");
        return;
      }
      setSelectedSeatIds(prev => [...prev, seat.id]);
    }
  };

  const handleContinue = async () => {
    if (selectedSeats.length === 0) {
      toast.error("Please select at least one seat.");
      return;
    }

    setIsLocking(true);
    try {
      // Attempt to lock seats in DB — pass seatNumber labels, not IDs
      const seatLabels = selectedSeats.map(s => s.label || s.seatNumber).filter(Boolean);
      await lockTripSeats(bus.id, seatLabels, fromOrder, toOrder, user.uid);
      
      // If we reach here, locking was successful (or at least didn't throw)
      navigate("/bus/passengers", {
        state: {
          ...location.state,
          selectedSeats,
          totalBaseFare
        }
      });
    } catch (err) {
      console.error("Locking error:", err);
      toast.error(err.message || "One or more seats just became unavailable. Please choose again.");
    } finally {
      setIsLocking(false);
    }
  };

  if (!bus) return null;

  return (
    <div className="min-h-screen bg-surface">
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center px-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><ArrowLeft size={20} /></button>
          <Stepper current={1} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-secondary">Select Your Seats</h1>
              <p className="text-xs text-gray-500 mt-1">Journey: <b>{route.from} → {route.to}</b> on {route.date}</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-sm bg-gray-100 border border-gray-200" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-sm bg-secondary border border-secondary" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Selected</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-sm bg-gray-300 border border-gray-300" />
                <span className="text-[10px] font-bold text-gray-400 uppercase">Booked</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl p-8 md:p-12 relative overflow-hidden">
            {/* Steering Wheel Indicator */}
            <div className="absolute top-8 right-8 w-10 h-10 border-4 border-gray-100 rounded-full flex items-center justify-center opacity-40">
              <div className="w-6 h-1 bg-gray-100" />
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                <p className="text-sm font-medium text-gray-400">Loading seat layout...</p>
              </div>
            ) : (
              <SeatGrid 
                seats={processedSeats} 
                onSeatSelect={handleSeatSelect} 
                layout="standard"
              />
            )}
          </div>

          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
            <Info size={18} className="text-blue-500 shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700 leading-relaxed">
              <b>Live Availability:</b> Seats are updated in real-time. A seat is held for 10 minutes once you proceed to passenger details.
            </p>
          </div>
        </div>

        <div className="lg:w-[320px] shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
            <h3 className="font-bold text-secondary mb-4">Selection Details</h3>
            
            {selectedSeats.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map(s => (
                    <div key={s.id} className="px-3 py-1.5 bg-secondary/10 border border-secondary/20 rounded-lg text-secondary text-xs font-bold flex items-center gap-2">
                      <Armchair size={12} /> {s.label}
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-gray-50 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Base Fare</span>
                    <span className="font-bold text-secondary">{formatPrice(totalBaseFare)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 italic">
                    <span>+ Convenience & Taxes</span>
                    <span>Next Step</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-xl">
                <Armchair size={24} className="mx-auto text-gray-200 mb-2" />
                <p className="text-xs text-gray-400">No seats selected yet</p>
              </div>
            )}

            <button
              onClick={handleContinue}
              disabled={selectedSeats.length === 0 || isLocking}
              className="w-full mt-6 py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isLocking ? <Loader2 size={18} className="animate-spin" /> : null}
              {isLocking ? "Locking Seats..." : "Continue to Details"}
            </button>
          </div>

          <div className="bg-[#1A2E5A] rounded-2xl p-5 text-white shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <BusIcon size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold truncate">{bus.name}</p>
                <p className="text-[10px] text-white/50">{bus.type}</p>
              </div>
            </div>
            <div className="text-[10px] flex items-center gap-2 text-white/60 mb-2">
              <CheckCircle2 size={12} className="text-emerald-400" /> Professional Partner
            </div>
            <div className="text-[10px] flex items-center gap-2 text-white/60">
              <Shield size={12} className="text-emerald-400" /> GPS Tracking Enabled
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
