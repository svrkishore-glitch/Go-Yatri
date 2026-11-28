import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { z } from "zod";
import toast from "react-hot-toast";
import { getPlatformFees } from "../services/bookingService";
import {
  ArrowLeft,
  UserCheck,
  CheckCircle2,
  Plus,
  Trash2,
  ChevronDown,
  Shield,
  Pencil,
  ChevronRight,
  ArrowRight,
} from "lucide-react";

import TripSummary from "../components/bus/TripSummary";
import FareSummary from "../components/bus/FareSummary";
import PromoCodeApply from "../components/common/PromoCodeApply";
import { useSavedPassengers } from "../hooks/useSavedPassengers";
import { useAuthStore } from "../store/authStore";

const steps = [
  { label: "Search", key: "search" },
  { label: "Select Seats", key: "seats" },
  { label: "Passenger Details", key: "passenger" },
  { label: "Payment", key: "payment" },
  { label: "Confirmation", key: "confirm" },
];

const emptyPassenger = { name: "", age: "", gender: "male" };

const passengerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  age: z.coerce.number().min(1, "Age must be at least 1").max(120, "Invalid age"),
  gender: z.enum(["male", "female", "other"]),
});

const checkoutSchema = z.object({
  passengers: z.array(passengerSchema).min(1, "At least one passenger is required"),
  contact: z.object({
    email: z.string().email("Please enter a valid email address"),
    mobile: z.string().regex(/^[0-9]{10}$/, "Mobile number must be 10 digits"),
  }),
});

export default function PassengerDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { passengers: savedPassengers } = useSavedPassengers();
  
  const bus = location.state?.bus;
  const route = location.state?.route || { date: "Today" };
  const selectedSeats = location.state?.selectedSeats || [];

  const [passengers, setPassengers] = useState(
    selectedSeats.length > 0
      ? selectedSeats.map(() => ({ ...emptyPassenger }))
      : [{ ...emptyPassenger }]
  );
  const [contact, setContact] = useState({
    mobile: "",
    email: "",
    whatsapp: true,
  });
  const [showFareDetails, setShowFareDetails] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const updatePassenger = (idx, field, value) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p))
    );
  };

  const addPassenger = () => {
    if (passengers.length >= selectedSeats.length) {
      toast.error("Passenger count cannot exceed selected seats.");
      return;
    }
    setPassengers((prev) => [...prev, { ...emptyPassenger }]);
  };

  const removePassenger = (idx) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((_, i) => i !== idx));
  };

  const [errors, setErrors] = useState({});
  const [convenienceFee, setConvenienceFee] = useState(40);
  const [gstRate, setGstRate] = useState(0);

  useEffect(() => {
    const loadFees = async () => {
      const fees = await getPlatformFees();
      if (fees) {
        setConvenienceFee(fees.busServiceFee || 40);
        setGstRate(fees.gstRate || 0);
      }
    };
    loadFees();
  }, []);

  const validateForm = () => {
    if (selectedSeats.length === 0) {
      toast.error("Please select seats before entering passenger details.");
      return false;
    }
    if (passengers.length !== selectedSeats.length) {
      toast.error("Passenger count must match selected seats.");
      return false;
    }
    const result = checkoutSchema.safeParse({ passengers, contact });
    if (!result.success) {
      const formattedErrors = {};
      result.error.issues.forEach(issue => {
        const path = issue.path.join('.');
        formattedErrors[path] = issue.message;
      });
      setErrors(formattedErrors);
      
      const firstError = result.error.issues[0];
      toast.error(`${firstError.path.join(' -> ')}: ${firstError.message}`);
      return false;
    }
    setErrors({});
    return true;
  };

  const baseFare = selectedSeats.reduce((s, seat) => s + Number(seat.price || 0), 0);
  const gst = Math.round((baseFare * gstRate) / 100);
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const totalFare = baseFare + convenienceFee + gst - discountAmount;

  const handleContinue = () => {
    if (validateForm()) {
      navigate("/bus/payment", {
        state: {
          ...location.state,
          bus,
          route,
          selectedSeats,
          passengers,
          contact,
          appliedCoupon,
          pricing: {
            baseFare,
            platformFee: convenienceFee,
            gst,
            discount: discountAmount,
            total: totalFare
          }
        },
      });
    }
  };

  if (!bus || selectedSeats.length === 0) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">No bus or seats selected</p>
          <button onClick={() => navigate("/bus")} className="px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold rounded-xl">
            Go to Bus Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile Header */}
      <header className="md:hidden bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between px-4 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-700 hover:text-primary rounded-lg">
            <ArrowLeft size={22} />
          </button>
          <div className="flex items-center gap-1.5">
            <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-8 object-contain" />
            <span className="text-lg font-extrabold tracking-tight">
              <span className="text-primary">Go</span>
              <span className="text-secondary">Yatri</span>
            </span>
          </div>
          <div className="flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-600 rounded-lg border border-green-200">
            <Shield size={12} />
            <span className="text-[11px] font-bold">100% Secure</span>
          </div>
        </div>
      </header>

      {/* Step Progress — sticky on desktop and mobile with back arrow */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="flex items-center px-4 md:px-6 py-3 max-w-5xl mx-auto overflow-hidden">
          <button onClick={() => navigate(-1)} className="flex items-center justify-center p-2 -ml-2 mr-2 md:mr-4 text-gray-600 hover:text-primary rounded-lg transition-colors shrink-0">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center justify-start md:justify-center flex-1 overflow-x-auto scrollbar-hide pb-1">
            {steps.map((step, i) => {
              const isActive = i === 2;
              const isCompleted = i < 2;
              return (
                <div key={step.key} className="flex items-center shrink-0">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        isActive
                          ? "bg-primary text-white"
                          : isCompleted
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {isCompleted ? <CheckCircle2 size={16} /> : i + 1}
                    </div>
                    <span className={`text-[10px] md:text-xs mt-1 font-medium whitespace-nowrap ${
                      isActive ? "text-primary font-semibold" : isCompleted ? "text-green-600" : "text-gray-400"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-8 md:w-16 h-[2px] mx-1 md:mx-2 ${
                      isCompleted ? "bg-green-400" : i === 2 ? "bg-primary/30" : "bg-gray-200"
                    }`}>
                      <div className="w-full h-full" style={{ backgroundImage: i >= 2 ? "repeating-linear-gradient(90deg, transparent, transparent 3px, currentColor 3px, currentColor 6px)" : "none" }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6">
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left */}
          <div className="flex-1 space-y-4">
            {/* Mobile Trip Summary */}
            <div className="lg:hidden">
              <TripSummary bus={bus} route={route} selectedSeats={selectedSeats} />
            </div>

            {/* Security Banner (mobile) */}
            <div className="lg:hidden flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
              <Shield size={16} className="text-green-600 shrink-0" />
              <p className="text-xs text-green-700 font-medium">Your information is safe and secure with us</p>
            </div>

            {/* Quick Select / Saved Passengers */}
            {savedPassengers.length > 0 && (
              <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-secondary text-sm md:text-base flex items-center gap-2">
                    <UserCheck size={16} className="text-primary" />
                    Quick Select Passengers
                  </h3>
                  <button 
                    onClick={() => navigate('/passengers')}
                    className="text-xs font-bold text-primary hover:text-primary-dark"
                  >
                    Manage
                  </button>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
                  {savedPassengers.map((savedUser) => (
                    <button
                      key={savedUser.id}
                      onClick={() => {
                        // Find the first empty passenger slot, or just update the first one
                        const emptyIndex = passengers.findIndex(p => !p.name);
                        const targetIdx = emptyIndex !== -1 ? emptyIndex : 0;
                        const newPassengers = [...passengers];
                        newPassengers[targetIdx] = { 
                          ...newPassengers[targetIdx], 
                          name: savedUser.name, 
                          age: savedUser.age, 
                          gender: savedUser.gender.toLowerCase() 
                        };
                        setPassengers(newPassengers);
                        toast.success(`Autofilled details for ${savedUser.name}`);
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs font-semibold text-gray-700 hover:bg-primary/5 hover:border-primary/30 transition-all shrink-0"
                    >
                      <Plus size={12} className="text-primary" />
                      {savedUser.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Passenger Details Section */}
            <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-secondary text-base">Passenger Details</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-primary font-semibold">{selectedSeats.length} Seats Selected</span>
                  <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs text-secondary font-medium border border-gray-200 rounded-lg px-2 py-1 hover:bg-gray-50">
                    <Pencil size={10} />
                    Edit Seats
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500 mb-4">Please enter the details of all passengers</p>

              <div className="space-y-4">
                {passengers.map((p, idx) => (
                  <div key={idx} className="border-b border-gray-100 pb-4 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-secondary">
                          Passenger {idx + 1} <span className="text-gray-400 font-normal">(Adult)</span>
                        </h4>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded-md">
                            Primary Contact
                          </span>
                        )}
                      </div>
                      {passengers.length > 1 && (
                        <button
                          onClick={() => removePassenger(idx)}
                          className="flex items-center gap-1 text-red-400 hover:text-red-600 text-xs font-medium"
                        >
                          <Trash2 size={14} />
                          <span className="hidden md:inline">Remove</span>
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="text-xs text-gray-500 font-medium mb-1.5 block">Full Name</label>
                        <input
                          type="text"
                          value={p.name}
                          onChange={(e) => updatePassenger(idx, "name", e.target.value)}
                          placeholder="Enter full name"
                          className={`w-full px-3 py-2.5 border ${errors[`passengers.${idx}.name`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-gray-400`}
                        />
                        {errors[`passengers.${idx}.name`] && <p className="text-xs text-red-500 mt-1">{errors[`passengers.${idx}.name`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 font-medium mb-1.5 block">Age</label>
                        <input
                          type="number"
                          value={p.age}
                          onChange={(e) => updatePassenger(idx, "age", e.target.value)}
                          placeholder="Age"
                          min={1} max={120}
                          className={`w-full px-3 py-2.5 border ${errors[`passengers.${idx}.age`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-gray-400`}
                        />
                        {errors[`passengers.${idx}.age`] && <p className="text-xs text-red-500 mt-1">{errors[`passengers.${idx}.age`]}</p>}
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 font-medium mb-1.5 block">Gender</label>
                        <div className="relative">
                          <select
                            value={p.gender}
                            onChange={(e) => updatePassenger(idx, "gender", e.target.value)}
                            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm appearance-none bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                          >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 font-medium mb-1.5 block">Seat Number</label>
                        <input
                          type="text"
                          value={selectedSeats[idx]?.label || ""}
                          readOnly
                          className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm bg-gray-50 text-gray-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Passenger Button */}
              <button
                onClick={addPassenger}
                className="mt-4 w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-primary/40 rounded-xl text-sm font-semibold text-primary bg-primary/5 hover:bg-primary/10 transition-all"
              >
                <Plus size={16} />
                Add Another Passenger
              </button>
            </div>

            {/* Contact Details */}
            <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
              <h3 className="font-bold text-secondary text-base mb-0.5">Contact Details</h3>
              <p className="text-xs text-gray-500 mb-4">Your ticket/booking details will be sent to this contact</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-medium mb-1.5 block">Mobile Number</label>
                  <input
                    type="tel"
                    value={contact.mobile}
                    onChange={(e) => setContact({ ...contact, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                    placeholder="+91 98765 43210"
                    className={`w-full px-3 py-2.5 border ${errors['contact.mobile'] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-gray-400`}
                  />
                  {errors['contact.mobile'] && <p className="text-xs text-red-500 mt-1">{errors['contact.mobile']}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-medium mb-1.5 block">Email Address</label>
                  <input
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact({ ...contact, email: e.target.value })}
                    placeholder="rahulsharma@gmail.com"
                    className={`w-full px-3 py-2.5 border ${errors['contact.email'] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 placeholder:text-gray-400`}
                  />
                  {errors['contact.email'] && <p className="text-xs text-red-500 mt-1">{errors['contact.email']}</p>}
                </div>
              </div>
              <label className="flex items-center gap-2 mt-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={contact.whatsapp}
                  onChange={(e) => setContact({ ...contact, whatsapp: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                />
                <span className="text-sm text-gray-600">Receive booking updates on WhatsApp</span>
              </label>
            </div>

            {/* Flexible Booking Card */}
            <div className="flex items-center justify-between p-3.5 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={18} className="text-green-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-800">Flexible Booking</p>
                  <p className="text-xs text-green-600">Free cancellation up to 6 hours before departure</p>
                </div>
              </div>
              <button className="flex items-center gap-0.5 text-xs text-primary font-semibold hover:underline shrink-0">
                View Policy <ChevronRight size={14} />
              </button>
            </div>

            {/* Promo Code Section (Integrated & Connected) */}
            <PromoCodeApply 
              totalAmount={baseFare + convenienceFee}
              category="Bus"
              userId={user?.uid}
              onApply={(info) => setAppliedCoupon(info)}
              onRemove={() => setAppliedCoupon(null)}
            />
          </div>

          {/* Right Sidebar (Desktop) */}
          <div className="hidden lg:block w-80 shrink-0 space-y-4">
            <TripSummary bus={bus} route={route} selectedSeats={selectedSeats} onEdit={() => navigate(-1)} />
            <FareSummary 
              selectedSeats={selectedSeats} 
              discount={discountAmount}
              couponCode={appliedCoupon?.code}
              convenienceFee={convenienceFee}
              gst={gst}
            />
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 md:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Total Amount</p>
            <div className="flex items-center gap-2">
              <p className="text-xl font-extrabold text-primary">₹{totalFare.toLocaleString("en-IN")}</p>
              <button
                onClick={() => setShowFareDetails(!showFareDetails)}
                className="text-xs text-primary font-medium flex items-center gap-0.5 hover:underline"
              >
                View Fare Details
                <ChevronDown size={12} className={`transition-transform ${showFareDetails ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>
          <button
            onClick={handleContinue}
            className="px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-bold text-sm rounded-xl shadow-md shadow-primary/25 hover:shadow-lg active:scale-[0.98] transition-all flex items-center gap-2"
          >
            Continue to Payment <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
