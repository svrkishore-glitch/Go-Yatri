import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronDown, Train as TrainIcon, Shield, User, AlertCircle, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { resolveBookingPricing, formatPrice } from "../services/unifiedPricingService";
import { useAuthStore } from "../store/authStore";

const berths = ["Lower", "Middle", "Upper", "Side Lower", "Side Upper", "No Preference"];
const steps = ["Search", "Select Train", "Passengers", "Payment", "Confirmation"];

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

export default function TrainPassengerDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { train, searchParams, selectedClass } = location.state || {};

  const [passengers, setPassengers] = useState([
    { name: "", age: "", gender: "Male", berth: "No Preference" },
  ]);
  const [contact, setContact] = useState({
    mobile: "",
    email: "",
    whatsapp: true,
  });
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!train) return;
    const loadPricing = async () => {
      try {
        const baseFare = (selectedClass?.price || train?.baseFare || 1450) * passengers.length;
        const res = await resolveBookingPricing("train", baseFare, passengers.length);
        setPricing(res);
      } catch (err) {
        toast.error("Failed to load fare details.");
      } finally {
        setLoading(false);
      }
    };
    loadPricing();
  }, [train, selectedClass, passengers.length]);

  const updateP = (i, field, val) => {
    const u = [...passengers];
    u[i][field] = val;
    setPassengers(u);
    if (errors[`${i}_${field}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${i}_${field}`];
      setErrors(newErrors);
    }
  };

  const addPax = () => {
    if (passengers.length >= 6) {
      toast.error("Maximum 6 passengers allowed per booking.");
      return;
    }
    setPassengers([...passengers, { name: "", age: "", gender: "Male", berth: "No Preference" }]);
  };

  const removePax = (i) => {
    if (passengers.length === 1) return;
    setPassengers(passengers.filter((_, idx) => idx !== i));
  };

  const validate = () => {
    const errs = {};
    passengers.forEach((p, i) => {
      if (!p.name.trim()) errs[`${i}_name`] = "Name is required";
      if (!p.age) errs[`${i}_age`] = "Age is required";
      if (p.age < 1 || p.age > 120) errs[`${i}_age`] = "Invalid age";
    });
    if (!contact.mobile || !/^[0-9]{10}$/.test(contact.mobile)) errs['contact.mobile'] = "Mobile number must be 10 digits";
    if (!contact.email || !/^\S+@\S+\.\S+$/.test(contact.email)) errs['contact.email'] = "Please enter a valid email address";
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) {
      toast.error("Please fix the errors before proceeding.");
      return;
    }
    navigate("/train/payment", {
      state: {
        train,
        searchParams,
        passengers,
        selectedClass,
        contact,
        pricing
      }
    });
  };

  if (!train) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrainIcon size={32} className="text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-secondary mb-2">Session Expired</h2>
          <p className="text-sm text-gray-500 mb-6">We couldn't find your selected train. Please search again to continue.</p>
          <button onClick={() => navigate("/train/search")} className="w-full py-3 bg-primary text-white font-bold rounded-xl">Search Trains</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center px-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft size={20} /></button>
          <Stepper current={2} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-secondary">Traveller Details</h1>
              <p className="text-xs text-gray-500 mt-0.5">Tickets will be sent to <b>{user?.email || "your email"}</b></p>
            </div>
            <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded-full uppercase tracking-wider">{selectedClass?.label || "Sleeper"}</span>
          </div>

          <div className="space-y-4">
            {passengers.map((pax, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm relative group">
                {passengers.length > 1 && (
                  <button onClick={() => removePax(i)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                )}
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User size={16} className="text-primary" />
                  </div>
                  <h3 className="font-bold text-secondary text-sm">Passenger {i + 1}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Full Name</label>
                    <input
                      type="text"
                      value={pax.name}
                      onChange={e => updateP(i, "name", e.target.value)}
                      placeholder="As per ID proof"
                      className={`w-full h-11 px-3 border ${errors[`${i}_name`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white transition-colors`}
                    />
                    {errors[`${i}_name`] && <p className="text-[10px] text-red-500 mt-1 font-medium">{errors[`${i}_name`]}</p>}
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Age</label>
                    <input
                      type="number"
                      value={pax.age}
                      onChange={e => updateP(i, "age", e.target.value)}
                      placeholder="e.g. 25"
                      className={`w-full h-11 px-3 border ${errors[`${i}_age`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white transition-colors`}
                    />
                    {errors[`${i}_age`] && <p className="text-[10px] text-red-500 mt-1 font-medium">{errors[`${i}_age`]}</p>}
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Gender</label>
                    <div className="relative">
                      <select
                        value={pax.gender}
                        onChange={e => updateP(i, "gender", e.target.value)}
                        className="w-full h-11 px-3 pr-10 border border-gray-200 rounded-xl text-sm appearance-none bg-white focus:outline-none focus:border-primary"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-50">
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Berth Preference</label>
                  <div className="flex flex-wrap gap-2">
                    {berths.map(b => (
                      <button
                        key={b}
                        onClick={() => updateP(i, "berth", b)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all
                          ${pax.berth === b ? "bg-secondary border-secondary text-white" : "bg-white border-gray-200 text-gray-600 hover:border-primary/40"}`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button onClick={addPax} className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-sm font-bold text-gray-400 hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2">
            <Plus size={16} /> Add Another Passenger
          </button>

          {/* Contact Details */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-bold text-secondary text-base mb-0.5">Contact Details</h3>
            <p className="text-xs text-gray-500 mb-4">Your ticket/booking details will be sent to this contact</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Mobile Number</label>
                <input
                  type="tel"
                  value={contact.mobile}
                  onChange={(e) => setContact({ ...contact, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                  placeholder="+91 98765 43210"
                  className={`w-full h-11 px-3 border ${errors['contact.mobile'] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white transition-colors`}
                />
                {errors['contact.mobile'] && <p className="text-[10px] text-red-500 mt-1 font-medium">{errors['contact.mobile']}</p>}
              </div>
              <div>
                <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Email Address</label>
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  placeholder="rahulsharma@gmail.com"
                  className={`w-full h-11 px-3 border ${errors['contact.email'] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white transition-colors`}
                />
                {errors['contact.email'] && <p className="text-[10px] text-red-500 mt-1 font-medium">{errors['contact.email']}</p>}
              </div>
            </div>
            <label className="flex items-center gap-2 mt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={contact.whatsapp}
                onChange={(e) => setContact({ ...contact, whatsapp: e.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
              />
              <span className="text-sm text-gray-600">Receive booking updates on WhatsApp</span>
            </label>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-3">
            <Shield size={18} className="text-blue-500 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-700 leading-relaxed">
              <b>Safe Booking:</b> Your data is protected with 256-bit encryption. We only share details required by IRCTC for ticket generation.
            </div>
          </div>
        </div>

        <div className="lg:w-[340px] shrink-0 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
            <h3 className="font-bold text-secondary mb-4 flex items-center justify-between">
              Price Breakdown
              <span className="text-[10px] text-gray-400 font-normal">({passengers.length} Pax)</span>
            </h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Base Fare</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing?.baseFare || 0)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Platform Fee</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing?.platformFee || 0)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST ({pricing?.gstRate}%)</span>
                <span className="font-semibold text-secondary">{formatPrice(pricing?.gst || 0)}</span>
              </div>
              <div className="h-px bg-gray-100 my-1" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-secondary text-base">Total Amount</span>
                <span className="text-xl font-extrabold text-primary">{formatPrice(pricing?.total || 0)}</span>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-2 italic">Inclusive of all IRCTC and Platform charges</p>
            </div>

            <button onClick={handleContinue} className="w-full mt-6 py-3.5 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2">
              Proceed to Payment →
            </button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 py-2 rounded-lg">
              <Shield size={12} /> VERIFIED BY GOYATRI SECURE
            </div>
          </div>

          <div className="bg-[#1A2E5A] rounded-2xl p-4 text-white">
            <div className="flex items-center gap-3 mb-3 pb-3 border-b border-white/10">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <TrainIcon size={20} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold truncate">{train.trainName}</p>
                <p className="text-[10px] text-white/60">#{train.trainNumber} · {selectedClass?.label}</p>
              </div>
            </div>
            <div className="flex justify-between items-center text-xs">
              <div className="text-center">
                <p className="font-bold">{train.dep}</p>
                <p className="text-white/50">{train.depCode}</p>
              </div>
              <div className="flex-1 px-4 flex flex-col items-center">
                <div className="w-full h-px bg-white/20 relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/40" />
                </div>
                <p className="text-[9px] text-white/40 mt-1">{train.dur}</p>
              </div>
              <div className="text-center">
                <p className="font-bold">{train.arr}</p>
                <p className="text-white/50">{train.arrCode}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
