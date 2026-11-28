import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft, Lock, Loader2, Shield, Tag, ChevronRight,
  CheckCircle2, Plane, Users, Smartphone, CreditCard, Landmark, Wallet
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { processDemoPayment, createFlightBooking } from "../services/flights/flightBookingService";
import { formatPrice } from "../services/unifiedPricingService";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", icon: <Smartphone size={20} />, sub: "PhonePe, Google Pay, BHIM" },
  { id: "card", label: "Card", icon: <CreditCard size={20} />, sub: "Credit / Debit Cards" },
  { id: "nb", label: "Banking", icon: <Landmark size={20} />, sub: "Net Banking" },
  { id: "wallet", label: "Wallet", icon: <Wallet size={20} />, sub: "Amazon Pay, Mobikwik" },
];

function Stepper({ current }) {
  const steps = ["Search", "Select Flight", "Passengers", "Payment", "Confirmation"];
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

export default function FlightPayment() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user } = useAuthStore();
  const { flight, selectedClass, passengers = [], searchParams, pricing, contact } = state || {};

  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!pricing || !flight) {
      navigate("/flight/search");
    }
  }, [pricing, flight, navigate]);

  const handlePay = async () => {
    if (!user?.uid) {
      toast.error("Session expired. Please login again.");
      navigate("/login");
      return;
    }

    if (method === "upi" && !upiId.trim()) {
      toast.error("Please enter a valid UPI ID");
      return;
    }

    setProcessing(true);
    try {
      const paymentRes = await processDemoPayment(pricing.total, method);

      if (paymentRes.success) {
        const booking = await createFlightBooking({
          userId: user.uid,
          userEmail: user.email,
          userName: user.displayName || "Guest",
          flight,
          cabinClass: selectedClass,
          passengers,
          searchParams,
          contact,
          payment: {
            ...pricing,
            method,
            transactionId: paymentRes.transactionId
          }
        });

        toast.success("Flight Booked Successfully!");
        navigate("/flight/confirmation", { state: { booking } });
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (!flight || !pricing) return null;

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
        <div className="flex-1 space-y-5">
          <h2 className="text-xl font-bold text-secondary">Payment Method</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PAYMENT_METHODS.map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left
                  ${method === m.id ? "border-primary bg-primary/5 shadow-md" : "border-gray-100 bg-white hover:border-gray-200"}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors
                  ${method === m.id ? "bg-primary text-white" : "bg-gray-50 text-gray-400"}`}>
                  {m.icon}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-secondary">{m.label}</p>
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{m.sub}</p>
                </div>
                {method === m.id && <CheckCircle2 size={18} className="text-primary" />}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            {method === "upi" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Enter UPI ID</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={upiId}
                      onChange={e => setUpiId(e.target.value)}
                      placeholder="username@upi"
                      className="flex-1 h-12 px-4 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary transition-all"
                    />
                    <button className="px-6 bg-secondary text-white font-bold rounded-xl text-xs hover:bg-secondary-dark">VERIFY</button>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-16 h-16 bg-white border border-gray-100 rounded-lg flex items-center justify-center text-2xl">QR</div>
                  <p className="text-xs text-gray-500">Scan this QR code with any UPI app like GPay, PhonePe or Paytm to pay instantly.</p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <Lock size={32} className="mx-auto text-gray-200 mb-3" />
                <p className="text-sm font-medium text-gray-400">Payment method encrypted & secured</p>
                <p className="text-xs text-gray-500 mt-1">Direct integration with major banks & providers.</p>
              </div>
            )}
          </div>

          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3">
            <Shield size={20} className="text-emerald-600 shrink-0" />
            <p className="text-xs text-emerald-700 font-medium italic">"GoYatri Secure Guarantee" - 100% money protection & hassle-free refunds.</p>
          </div>
        </div>

        <div className="lg:w-[340px] shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-50">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <Plane size={16} className="text-primary rotate-45" />
              </div>
              <h3 className="font-bold text-secondary text-sm">Fare Details</h3>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Base Fare</span>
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
              <div className="h-px bg-gray-100 my-1" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-secondary text-base">To Pay</span>
                <span className="text-2xl font-extrabold text-primary">{formatPrice(pricing.total)}</span>
              </div>
            </div>

            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full mt-6 py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {processing ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
              {processing ? "Securing Payment..." : `Pay ${formatPrice(pricing.total)}`}
            </button>
          </div>

          <div className="bg-[#1A2E5A] rounded-2xl p-5 text-white">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-white/40 mb-3">Booking Details</h4>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">{flight.logo}</div>
              <div className="flex-1">
                <p className="text-xs font-bold">{flight.airline} · {flight.flightNumber}</p>
                <p className="text-[10px] text-white/60">{selectedClass} · {searchParams.adults} Adult{searchParams.adults > 1 ? "s" : ""}</p>
              </div>
            </div>
            <div className="flex items-center justify-between py-2 border-t border-white/5">
              <div className="flex items-center gap-1.5">
                <Users size={12} className="text-white/40" />
                <span className="text-[10px] font-bold text-white/60 uppercase">{passengers.length} Traveller{passengers.length > 1 ? "s" : ""}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag size={12} className="text-white/40" />
                <span className="text-[10px] font-bold text-white/60 uppercase">REFUNDABLE</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
