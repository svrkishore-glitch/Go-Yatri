import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, AlertTriangle, Bus, Plane, TrainFront, Clock, Info, CheckCircle2, Loader2 } from "lucide-react";
import { getBookingDetails, cancelBooking } from "../services/bookingService";
import toast from "react-hot-toast";


const bookingDetail = {
  bookingId: "B123456",
  pnr: "PNR789",
  bookedDate: "12 Oct 2023",
  status: "Confirmed",
  operator: "VRL Travels",
  vehicleType: "Volvo A/C Sleeper",
  operatorRating: "4.5",
  departureTime: "10:00 PM",
  departureDate: "15 Oct 2023",
  from: "Bangalore",
  duration: "8h 30m",
  arrivalTime: "06:30 AM",
  arrivalDate: "16 Oct 2023",
  to: "Mumbai",
  boardingPoint: "Madiwala",
  droppingPoint: "Andheri",
  seats: ["U1", "U2"],
  passengers: [
    { name: "John Doe", age: 30, gender: "Male", seat: "U1", status: "Confirmed" },
    { name: "Jane Doe", age: 28, gender: "Female", seat: "U2", status: "Confirmed" }
  ],
  payment: { ticketPrice: 1500, serviceFee: 50, gst: 75, discount: 100, total: 1525 }
};

export default function CancelBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getBookingDetails(id);
        setB(data);
      } catch (err) {
        console.error("Failed to load booking details", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex">
        
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (!b) return null;

  const bData = {
    ...bookingDetail,
    ...b,
    payment: b.payment || bookingDetail.payment,
    passengers: b.passengers || bookingDetail.passengers,
    seats: b.seats || (Array.isArray(b.selectedSeats) ? b.selectedSeats.map(s => s.label) : (b.seats || bookingDetail.seats)),
  };

  const isFlight = bData.type === "flight" || bData.bookingType === "flight";
  const isTrain  = bData.type === "train"  || bData.bookingType === "train";
  const TransportIcon = isFlight ? Plane : (isTrain ? TrainFront : Bus);


  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      await cancelBooking(id);
      toast.success("Booking cancelled successfully.");
      navigate("/bookings");
    } catch (err) {
      toast.error("Failed to cancel booking.");
    } finally {
      setIsCancelling(false);
    }
  };

  const totalPaid = bData.total || bData.payment?.total || 0;
  const cancellationCharge = Math.min(245, totalPaid * 0.1);
  const convenienceFee = 50;
  const refundAmount = Math.max(0, totalPaid - cancellationCharge - convenienceFee);

  const refund = {
    totalPaid,
    cancellationCharge,
    convenienceFee,
    refundAmount,
  };

  return (
    <div className="bg-surface">
      <div className="w-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-100">
          <div className="flex items-center gap-4 px-4 md:px-8 py-3 md:py-4">
            <Link
              to={`/bookings/${id}`}
              className="flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#FF6B00] transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Back to Booking Details</span>
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-8">
          {/* Warning Banner */}
          <div className="flex items-center gap-4 p-5 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-2xl mb-8">
            <div className="w-12 h-12 rounded-full bg-[#EF4444]/20 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} className="text-[#EF4444]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Cancel Booking</h2>
              <p className="text-sm text-[#64748B] mt-0.5">
                Are you sure you want to cancel this booking? This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            {/* LEFT Column */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* Booking Summary */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Booking Summary</h3>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 flex items-center justify-center">
                      <TransportIcon size={20} className="text-[#FF6B00]" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-[#0F172A]">{bData.from || bData.route?.from}</h4>
                        <span className="text-[#64748B]">→</span>
                        <h4 className="text-base font-bold text-[#0F172A]">{bData.to || bData.route?.to}</h4>
                      </div>
                      <p className="text-sm text-[#64748B] mt-0.5">
                        {(isFlight ? bData.flightDetails?.airline : bData.operator) || bData.bus?.name || "Operator"} • {isFlight ? (bData.flightDetails?.flightNumber || bData.cabinClass) : (bData.vehicleType || bData.bus?.type || "Standard")}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 p-4 bg-surface rounded-xl">
                    <div>
                      <p className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide mb-0.5">Date</p>
                      <p className="text-sm font-semibold text-[#0F172A]">{bData.departureDate || bData.route?.date}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide mb-0.5">Time</p>
                      <p className="text-sm font-semibold text-[#0F172A]">{bData.departureTime || bData.bus?.departure?.time}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide mb-0.5">PNR</p>
                      <p className="text-sm font-semibold text-[#0F172A]">{bData.pnr}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Passenger List */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Passengers to Cancel</h3>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {bData.passengers.map((p, i) => (
                    <div key={i} className="px-6 py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#FF6B00]/10 flex items-center justify-center text-sm font-bold text-[#FF6B00]">
                          {(p.fullName || p.name || p.firstName || "P").charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A]">{p.fullName || p.name || `${p.title || ""} ${p.firstName || ""} ${p.lastName || ""}`.trim()}</p>
                          <p className="text-xs text-[#64748B]">
                            {p.age || p.passengerType || "Adult"} / {p.gender} • {isFlight ? "Seat " + (p.seat || `${i+1}A`) : "Seat " + (p.seat || bData.seats[i] || "N/A")}
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-[#22C55E]/10 text-[#22C55E] text-xs font-semibold rounded-full capitalize">
                        {p.status || bData.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Cancellation Policy</h3>
                </div>
                <div className="p-6 space-y-3">
                  <PolicyRow time="Before 24 hours" charge="10% of ticket price" />
                  <PolicyRow time="12 - 24 hours before" charge="25% of ticket price" />
                  <PolicyRow time="6 - 12 hours before" charge="50% of ticket price" active />
                  <PolicyRow time="Less than 6 hours" charge="No refund" />
                </div>
              </div>
            </div>

            {/* RIGHT Column */}
            <div className="w-full md:w-90 shrink-0 space-y-6">
              {/* Refund Breakdown */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Refund Breakdown</h3>
                </div>
                <div className="p-6 space-y-3">
                  <RefundRow label="Total Paid" value={`₹${refund.totalPaid}`} />
                  <RefundRow label="Cancellation Charge (10%)" value={`-₹${refund.cancellationCharge}`} className="text-[#EF4444]" />
                  <RefundRow label="Convenience Fee" value={`-₹${refund.convenienceFee}`} className="text-[#EF4444]" />
                  <div className="pt-4 mt-4 border-t border-[#E2E8F0]">
                    <div className="flex items-center justify-between p-4 bg-[#22C55E]/10 rounded-xl">
                      <span className="text-base font-bold text-[#0F172A]">Refund Amount</span>
                      <span className="text-xl font-bold text-[#22C55E]">₹{refund.refundAmount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Alerts */}
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">Refund will be processed within 5-7 business days to your original payment method.</p>
              </div>

              <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <Clock size={16} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700">Current cancellation window: 6-12 hours before departure.</p>
              </div>

              {/* CTA Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleCancel}
                  disabled={isCancelling}
                  className="w-full flex items-center justify-center gap-2 h-12 bg-[#EF4444] text-white text-sm font-semibold rounded-xl hover:bg-red-600 transition-colors shadow-md shadow-red-500/20 disabled:opacity-50"
                >
                  {isCancelling ? <Loader2 size={18} className="animate-spin" /> : <AlertTriangle size={18} />}
                  <span>{isCancelling ? "Cancelling..." : "Yes, Cancel Booking"}</span>
                </button>
                <Link
                  to={`/bookings/${id}`}
                  className="w-full flex items-center justify-center h-12 text-[#0F172A] text-sm font-semibold rounded-xl border border-[#E2E8F0] hover:bg-surface transition-colors"
                >
                  Go Back
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PolicyRow({ time, charge, active }) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg ${active ? "bg-[#FF6B00]/5 border border-[#FF6B00]/20" : ""}`}>
      <div className="flex items-center gap-2">
        {active && <CheckCircle2 size={14} className="text-[#FF6B00]" />}
        <span className={`text-sm ${active ? "font-semibold text-[#FF6B00]" : "text-[#64748B]"}`}>{time}</span>
      </div>
      <span className={`text-sm font-medium ${active ? "text-[#FF6B00]" : "text-[#0F172A]"}`}>{charge}</span>
    </div>
  );
}

function RefundRow({ label, value, className = "" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className={`text-sm font-semibold text-[#0F172A] ${className}`}>{value}</span>
    </div>
  );
}

