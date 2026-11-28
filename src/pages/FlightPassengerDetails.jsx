import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronDown, Plus, Shield, User, Info, Plane, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { resolveBookingPricing, formatPrice } from "../services/unifiedPricingService";
import { useAuthStore } from "../store/authStore";

const TITLES = ["Mr", "Mrs", "Ms", "Dr", "Master"];
const GENDERS = ["Male", "Female", "Other"];
const NATIONALITIES = ["Indian", "American", "British", "Australian", "Other"];
const steps = ["Search", "Select Flight", "Passengers", "Payment", "Confirmation"];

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

const defaultPax = (type = "adult") => ({
  type, title: "Mr", firstName: "", lastName: "", gender: "Male",
  nationality: "Indian"
});

export default function FlightPassengerDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { flight, selectedClass, searchParams } = location.state || {};

  const initPassengers = () => {
    const paxList = [];
    const adults = searchParams?.adults || 1;
    const children = searchParams?.children || 0;
    const infants = searchParams?.infants || 0;
    for (let i = 0; i < adults; i++) paxList.push(defaultPax("adult"));
    for (let i = 0; i < children; i++) paxList.push(defaultPax("child"));
    for (let i = 0; i < infants; i++) paxList.push(defaultPax("infant"));
    return paxList;
  };

  const [passengers, setPassengers] = useState(initPassengers);
  const [contact, setContact] = useState({
    mobile: "",
    email: "",
    whatsapp: true,
  });
  const [pricing, setPricing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!flight) return;
    const loadPricing = async () => {
      try {
        const basePricePerPax = selectedClass === "Business" ? flight.biz : (selectedClass === "Premium Economy" ? flight.prem : flight.eco);
        const totalBaseFare = basePricePerPax * (searchParams?.adults || 1) + (basePricePerPax * 0.75 * (searchParams?.children || 0)) + (basePricePerPax * 0.1 * (searchParams?.infants || 0));
        const res = await resolveBookingPricing("flight", totalBaseFare, passengers.length);
        setPricing(res);
      } catch (err) {
        toast.error("Failed to calculate fare.");
      } finally {
        setLoading(false);
      }
    };
    loadPricing();
  }, [flight, selectedClass, passengers.length, searchParams]);

  const updatePax = (idx, key, val) => {
    const next = [...passengers];
    next[idx] = { ...next[idx], [key]: val };
    setPassengers(next);
    if (errors[`${idx}_${key}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${idx}_${key}`];
      setErrors(newErrors);
    }
  };

  const validate = () => {
    const errs = {};
    passengers.forEach((p, i) => {
      if (!p.firstName.trim()) errs[`${i}_firstName`] = true;
      if (!p.lastName.trim()) errs[`${i}_lastName`] = true;
    });
    if (!contact.mobile || !/^[0-9]{10}$/.test(contact.mobile)) errs['contact.mobile'] = "Mobile number must be 10 digits";
    if (!contact.email || !/^\S+@\S+\.\S+$/.test(contact.email)) errs['contact.email'] = "Please enter a valid email address";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) {
      toast.error("Please fill in all required fields.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    navigate("/flight/payment", {
      state: { flight, selectedClass, passengers, searchParams, contact, pricing },
    });
  };

  if (!flight) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
        <div>
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plane size={32} className="text-gray-400 rotate-45" />
          </div>
          <h2 className="text-xl font-bold text-secondary mb-2">No Flight Selected</h2>
          <p className="text-sm text-gray-500 mb-6">Please search for flights to start your booking.</p>
          <button onClick={() => navigate("/flight/search")} className="w-full py-3 bg-primary text-white font-bold rounded-xl">Search Flights</button>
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
          <div className="bg-[#1A2E5A] rounded-2xl p-5 text-white shadow-xl">
            <div className="flex items-center gap-4">
              <div className="text-4xl">{flight.logo}</div>
              <div className="flex-1">
                <p className="font-bold text-lg">{flight.airline} · {flight.flightNumber}</p>
                <p className="text-white/60 text-sm">{flight.dep} → {flight.arr} · {flight.dur} · {flight.stops}</p>
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-white/50 text-[10px] uppercase font-bold tracking-widest">Total Fare</p>
                <p className="text-2xl font-extrabold">{formatPrice(pricing?.total || 0)}</p>
              </div>
            </div>
          </div>

          <h1 className="text-xl font-bold text-secondary">Traveller Details</h1>

          {passengers.map((pax, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-4 border-b border-gray-50">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User size={16} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-secondary text-sm">Traveller {i + 1}</h3>
                  <p className="text-[10px] text-gray-400 uppercase font-bold">{pax.type}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="col-span-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Title</label>
                  <select
                    value={pax.title}
                    onChange={e => updatePax(i, "title", e.target.value)}
                    className="w-full h-11 px-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white"
                  >
                    {TITLES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">First Name</label>
                  <input
                    type="text"
                    value={pax.firstName}
                    onChange={e => updatePax(i, "firstName", e.target.value)}
                    placeholder="As on Passport/ID"
                    className={`w-full h-11 px-3 border ${errors[`${i}_firstName`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white`}
                  />
                </div>
                <div className="col-span-1">
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Last Name</label>
                  <input
                    type="text"
                    value={pax.lastName}
                    onChange={e => updatePax(i, "lastName", e.target.value)}
                    placeholder="Surname"
                    className={`w-full h-11 px-3 border ${errors[`${i}_lastName`] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm focus:outline-none focus:border-primary bg-white`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Gender</label>
                  <select
                    value={pax.gender}
                    onChange={e => updatePax(i, "gender", e.target.value)}
                    className="w-full h-11 px-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white"
                  >
                    {GENDERS.map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-500 uppercase mb-1.5 block">Nationality</label>
                  <select
                    value={pax.nationality}
                    onChange={e => updatePax(i, "nationality", e.target.value)}
                    className="w-full h-11 px-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white"
                  >
                    {NATIONALITIES.map(n => <option key={n}>{n}</option>)}
                  </select>
                </div>
              </div>

            </div>
          ))}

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

          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3">
            <Shield size={18} className="text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-700 leading-relaxed">
              <b>Travel Secure:</b> We follow strict data protection guidelines. Your details are safe and shared only with the airline (<b>{flight.airline}</b>) for your booking.
            </div>
          </div>
        </div>

        <div className="lg:w-[340px] shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-24">
            <h3 className="font-bold text-secondary mb-4">Fare Breakdown</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Base Fare ({passengers.length} Pax)</span>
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
                <span className="font-bold text-secondary text-base">Grand Total</span>
                <span className="text-2xl font-extrabold text-primary">{formatPrice(pricing?.total || 0)}</span>
              </div>
            </div>

            <button onClick={handleContinue} className="w-full mt-6 py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl transition-all">
              Proceed to Payment
            </button>

            <div className="mt-6 space-y-3 pt-6 border-t border-gray-50">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Info size={14} className="text-primary" />
                <span>Baggage: {flight.baggage}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Info size={14} className="text-primary" />
                <span>Meals: {flight.meal}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Info size={14} className="text-primary" />
                <span>Refundable: {flight.refund}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
