import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft, Tag, Loader2, Shield, Lock, ChevronDown, CheckCircle2,
  Smartphone, CreditCard, Landmark, Wallet, Bus as BusIcon, Users
} from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { processDemoPayment, createBooking } from "../services/bookingService";
import { formatPrice } from "../services/unifiedPricingService";
import toast from "react-hot-toast";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: <Smartphone size={20} />, sub: "Pay with any UPI App" },
  { id: "card", label: "Card", icon: <CreditCard size={20} />, sub: "Safe & Encrypted" },
  { id: "nb", label: "NB", icon: <Landmark size={20} />, sub: "All Major Banks" },
  { id: "wallet", label: "Wallet", icon: <Wallet size={20} />, sub: "PhonePe, Amazon Pay" },
];

function Stepper({ current }) {
  const steps = ["Search", "Seats", "Passengers", "Payment", "Confirm"];
  return (
    <div className="flex items-center justify-center py-4 px-4 overflow-x-auto">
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
            {i < steps.length - 1 && <div className={`w-6 md:w-12 h-0.5 mx-1 mb-4 ${done ? "bg-emerald-400" : "bg-gray-200"}`} />}
          </div>
        );
      })}
    </div>
  );
}

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { 
    bus, route, selectedSeats = [], passengers = [], contact = {}, 
    fromOrder, toOrder, seatCollection = "seats", appliedCoupon, pricing 
  } = location.state || {};

  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!bus || !pricing) {
      navigate("/bus");
    }
  }, [bus, pricing, navigate]);

  const handlePay = async () => {
    if (!user?.uid) {
      toast.error("Please login to proceed.");
      navigate("/login");
      return;
    }

    if (method === "upi" && !upiId.trim()) {
      toast.error("Please enter a valid UPI ID");
      return;
    }

    setIsProcessing(true);
    try {
      const paymentRes = await processDemoPayment(pricing.total, {
        name: passengers[0]?.name || user.displayName,
        email: contact.email || user.email,
        mobile: contact.mobile,
      });

      if (paymentRes.success) {
        const booking = await createBooking({
          userId: user.uid,
          tripId: bus.id,
          bus,
          route,
          selectedSeats,
          passengers,
          contact,
          paymentId: paymentRes.transactionId,
          fromOrder,
          toOrder,
          seatCollection,
          pricing,
          category: "bus",
          operatorId: bus.operatorId || null
        });

        toast.success("Bus Ticket Booked Successfully!");
        navigate("/bus/confirmation", { state: { booking, bus, route } });
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Payment failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!bus || !pricing) return null;

  return (
    <div className="min-h-screen bg-surface">
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center px-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <Stepper current={3} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <h2 className="text-xl font-bold text-secondary">Payment Method</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PAYMENT_METHODS.map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left
                  ${method === m.id ? "border-primary bg-primary/5 shadow-lg shadow-primary/5" : "border-gray-100 bg-white hover:border-gray-200"}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors
                  ${method === m.id ? "bg-primary text-white" : "bg-gray-50 text-gray-400"}`}>
                  {m.icon}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-secondary">{m.label}</p>
                  <p className="text-[10px] text-gray-500 font-bold tracking-wider">{m.sub}</p>
                </div>
                {method === m.id && <CheckCircle2 size={20} className="text-primary" />}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            {method === "upi" ? (
              <div className="space-y-4">
                <label className="text-xs font-bold text-gray-500 uppercase block">UPI ID</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={upiId}
                    onChange={e => setUpiId(e.target.value)}
                    placeholder="e.g. mobile@upi"
                    className="flex-1 h-12 px-4 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary"
                  />
                  <button className="px-6 bg-secondary text-white font-bold rounded-xl text-xs">VERIFY</button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-400">
                <Lock size={32} className="mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">Safe & Encrypted Checkout</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:w-[340px] shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
            <h3 className="font-bold text-secondary mb-5 border-b border-gray-50 pb-4">Fare Details</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Base Fare ({selectedSeats.length} Seats)</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing.baseFare)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Convenience Fee</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing.platformFee)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing.gst)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount</span>
                  <span>-{formatPrice(pricing.discount || 0)}</span>
                </div>
              )}
              <div className="h-px bg-gray-100 my-1" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-secondary text-base">To Pay</span>
                <span className="text-2xl font-extrabold text-primary">{formatPrice(pricing.total)}</span>
              </div>
            </div>

            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full mt-6 py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2 hover:shadow-xl active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
              {isProcessing ? "Processing..." : `Pay ${formatPrice(pricing.total)}`}
            </button>
          </div>

          <div className="bg-[#1A2E5A] rounded-2xl p-5 text-white shadow-lg">
             <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/5">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <BusIcon size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold truncate">{bus.name}</p>
                <p className="text-[10px] text-white/50">{bus.type}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[9px] text-white/40 uppercase font-bold tracking-widest">From</p>
                  <p className="text-sm font-bold">{route.from}</p>
                  <p className="text-[10px] text-white/50">{bus.departure.time}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-white/40 uppercase font-bold tracking-widest">To</p>
                  <p className="text-sm font-bold">{route.to}</p>
                  <p className="text-[10px] text-white/50">{bus.arrival.time}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-white/5 flex items-center gap-2">
                <Users size={12} className="text-white/40" />
                <span className="text-[10px] font-bold text-white/60">{passengers.length} Traveller{passengers.length > 1 ? "s" : ""}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
