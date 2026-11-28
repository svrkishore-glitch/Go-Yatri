import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Copy, Download, Printer, Share2, MapPin, Bus, Plane, AlertCircle, X, Loader2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { getBookingDetails } from "../services/bookingService";
import { useEffect } from "react";
import EmptyState from "../components/common/EmptyState";
import toast from "react-hot-toast";
import TicketQRCode from "../components/tickets/TicketQRCode";
import {
  buildTicketPayloadFromBooking,
  downloadBlob,
  generateTicketPdf,
  getTicketFilename,
  shareTicketPdf,
} from "../services/tickets/pdfTicketService";

export default function BookingDetails() {
  const { id } = useParams();
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getBookingDetails(id);
        setB(data);
      } catch (err) {
        console.error("Failed to load booking details", err);
        setError(err.message || "Failed to load booking details. Please check your network and try again.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex">
        
        <div className="flex items-center justify-center flex-1">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !b) {
    return (
      <div className="min-h-screen bg-surface flex">
        
        <div className="flex items-center justify-center flex-1 p-8">
          <EmptyState
            icon={AlertCircle}
            title={error ? "Error Loading Booking" : "Booking Not Found"}
            message={error || "We couldn't find a booking with this ID. It may have been deleted or never existed."}
            actionText="Back to Bookings"
            onAction={() => window.history.back()}
          />
        </div>
      </div>
    );
  }

  const bData = {
    ...b,
    payment: b.payment || { ticketPrice: 0, serviceFee: 0, gst: 0, discount: 0, total: b.amount || 0 },
    passengers: b.passengers || [],
    seats: b.seats || (b.selectedSeats ? b.selectedSeats.map(s => s.label) : [])
  };

  const isFlight = bData.type === "flight" || bData.bookingType === "flight";
  const isTrain = bData.type === "train" || bData.bookingType === "train";
  const fd = bData.flightDetails || {};
  const ticket = buildTicketPayloadFromBooking(bData);
  const TransIcon = isFlight ? Plane : Bus;

  const handleDownloadTicket = () => {
    const blob = generateTicketPdf(ticket);
    downloadBlob(blob, getTicketFilename(ticket));
    toast.success("Ticket PDF downloaded");
  };

  const handleShareTicket = async () => {
    try {
      const result = await shareTicketPdf(ticket);
      if (result === "downloaded") toast.success("Sharing is unavailable here, so the PDF was downloaded");
      else toast.success("Ticket ready to share");
    } catch (error) {
      if (error?.name !== "AbortError") toast.error("Unable to share ticket");
    }
  };

  return (
    <div className="bg-surface">
      <div className="w-full">
        {/* Header */}
        <div className="bg-white border-b border-gray-100">
          <div className="flex items-center justify-between px-4 py-3 md:px-8 md:py-4">
            <Link to="/bookings" className="flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#FF6B00] transition-colors">
              <ArrowLeft size={18} /><span>Back to Bookings</span>
            </Link>
          </div>
        </div>

        <div className="p-4 md:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:gap-8">
            {/* LEFT Column */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* Confirmed banner */}
              <div className="flex items-center gap-4 p-5 bg-[#22C55E]/10 border border-[#22C55E]/20 rounded-2xl">
                <div className="w-12 h-12 rounded-full bg-[#22C55E]/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={24} className="text-[#22C55E]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">Booking Confirmed!</h2>
                  <p className="text-sm text-[#64748B] mt-0.5">Your booking has been confirmed. E-ticket has been sent to your email.</p>
                </div>
              </div>

              {/* Info row */}
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                <InfoBox label="Booking ID" value={bData.id || bData.bookingId} copyable />
                <InfoBox label="PNR Number" value={bData.pnr} copyable />
                <InfoBox label="Booked On" value={bData.createdAt ? new Date(bData.createdAt).toLocaleDateString() : bData.bookedDate} />
              </div>

              {/* Trip Details Card */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#0F172A]">Trip Details</h3>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#22C55E]/10 text-[#22C55E] capitalize">{bData.status}</span>
                </div>
                <div className="p-6">
                  {/* Operator/Airline row */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/10 flex items-center justify-center">
                      <TransIcon size={20} className="text-[#FF6B00]" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {isFlight ? (fd.airline || bData.operator || "GoYatri Airlines") : isTrain ? (bData.trainName || bData.operator || "GoYatri Rail") : (bData.operator || bData.bus?.name || "GoYatri Operator")}
                      </span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-[#64748B]">
                          {isFlight ? (fd.flightNumber || "") + " · " + (bData.cabinClass || "Economy") : isTrain ? (bData.trainNumber || "") + " · " + (bData.class || bData.vehicleType || "Reserved Class") : (bData.vehicleType || "A/C Seater")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="flex items-start gap-6">
                    <div className="flex-1">
                      <p className="text-2xl font-bold text-[#0F172A]">{isFlight ? fd.dep : (bData.departureTime || bData.bus?.departure?.time || "N/A")}</p>
                      <p className="text-sm text-[#64748B] mt-0.5">{bData.journeyDate || bData.departureDate || bData.route?.date || "N/A"}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <MapPin size={14} className="text-[#FF6B00] shrink-0" />
                        <p className="text-xs text-[#64748B]">{isFlight ? (fd.depFull || bData.from) : (bData.from || bData.route?.from || "Origin")}</p>
                      </div>
                      {isFlight && fd.depTerminal && <p className="text-xs text-primary font-medium mt-0.5 ml-4">{fd.depTerminal}</p>}
                    </div>
                    <div className="flex flex-col items-center pt-2 shrink-0">
                      <span className="text-xs font-medium text-[#64748B] mb-2">{isFlight ? fd.dur : (bData.duration || "N/A")}</span>
                      <div className="w-24 h-px bg-[#E2E8F0] relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FF6B00]" />
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#22C55E]" />
                      </div>
                      {isFlight && <span className="text-[10px] text-emerald-500 mt-1 font-semibold">{fd.stops || "Non-stop"}</span>}
                    </div>
                    <div className="flex-1 text-right">
                      <p className="text-2xl font-bold text-[#0F172A]">{isFlight ? fd.arr : (bData.arrivalTime || bData.bus?.arrival?.time || "N/A")}</p>
                      <p className="text-sm text-[#64748B] mt-0.5">{bData.journeyDate || bData.arrivalDate || bData.route?.date || "N/A"}</p>
                      <div className="flex items-center justify-end gap-2 mt-2">
                        <MapPin size={14} className="text-[#22C55E] shrink-0" />
                        <p className="text-xs text-[#64748B]">{isFlight ? (fd.arrFull || bData.to) : (bData.to || bData.route?.to || "Destination")}</p>
                      </div>
                      {isFlight && fd.arrTerminal && <p className="text-xs text-primary font-medium mt-0.5 mr-4">{fd.arrTerminal}</p>}
                    </div>
                  </div>

                  {/* Boarding / Dropping or Baggage */}
                  <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#E2E8F0]">
                    {isFlight ? (
                      <>
                        <div>
                          <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">Baggage</p>
                          <p className="text-sm font-medium text-[#0F172A]">{fd.baggage || "15 kg"}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">Meal</p>
                          <p className="text-sm font-medium text-[#0F172A]">{fd.meal || "Paid Meal"}</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">Boarding Point</p>
                          <p className="text-sm font-medium text-[#0F172A]">{bData.boardingPoint || bData.bus?.departure?.location || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">Dropping Point</p>
                          <p className="text-sm font-medium text-[#0F172A]">{bData.droppingPoint || bData.bus?.arrival?.location || "N/A"}</p>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Seats / Cabin info */}
                  <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
                    <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-2">{isFlight ? "Cabin Class" : "Seats"}</p>
                    <div className="flex gap-2 flex-wrap">
                      {isFlight ? (
                        <span className="px-3 py-1 bg-[#FF6B00]/10 text-[#FF6B00] text-sm font-semibold rounded-lg">{bData.cabinClass || "Economy"}</span>
                      ) : (
                        bData.seats.map((seat) => (
                          <span key={seat} className="px-3 py-1 bg-[#FF6B00]/10 text-[#FF6B00] text-sm font-semibold rounded-lg">{seat}</span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Passenger Details */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Passenger Details</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#E2E8F0]">
                        <th className="text-left px-6 py-3 text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">Name</th>
                        <th className="text-left px-6 py-3 text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">Gender / Type</th>
                        <th className="text-left px-6 py-3 text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">{isFlight ? "Seat" : "Seat"}</th>
                        <th className="text-left px-6 py-3 text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bData.passengers.map((p, i) => (
                        <tr key={i} className={i < bData.passengers.length - 1 ? "border-b border-[#E2E8F0]" : ""}>
                          <td className="px-6 py-4 text-sm font-medium text-[#0F172A]">
                            {p.fullName || p.name || `${p.title || ""} ${p.firstName || ""} ${p.lastName || ""}`.trim() || "—"}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#64748B] capitalize">
                            {p.gender || "—"} / {p.passengerType || p.type || "Adult"}
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 bg-[#FF6B00]/10 text-[#FF6B00] text-xs font-semibold rounded-md">
                              {isFlight ? `${i+1}A` : (p.seat || bData.seats[i] || "—")}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 bg-[#22C55E]/10 text-[#22C55E] text-xs font-semibold rounded-full">
                              {p.status || bData.status || "Confirmed"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0]">
                  <h3 className="text-base font-bold text-[#0F172A]">Payment Summary</h3>
                </div>
                <div className="p-6 space-y-3">
                  <PaymentRow label={`Ticket Price (${bData.passengers.length} passengers)`} value={`₹${bData.payment.ticketPrice || 0}`} />
                  <PaymentRow label="Convenience Fee" value={`₹${bData.payment.serviceFee || 0}`} />
                  <PaymentRow label="GST" value={`₹${bData.payment.gst || 0}`} />
                  <PaymentRow label="Discount" value={`-₹${Math.abs(bData.payment.discount || 0)}`} className="text-[#22C55E]" />
                  <div className="pt-3 mt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-base font-bold text-[#0F172A]">Total Amount</span>
                    <span className="text-xl font-bold text-[#FF6B00]">₹{(bData.total || bData.payment.total || 0).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT Column — Sidebar */}
            <div className="w-full md:w-[320px] shrink-0 space-y-6">
              {/* QR Code */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-6 text-center">
                <h4 className="text-sm font-bold text-[#0F172A] mb-4">E-Ticket QR Code</h4>
                <div className="w-40 h-40 mx-auto bg-white border border-[#E2E8F0] rounded-xl flex items-center justify-center mb-4 p-3">
                  <TicketQRCode value={`${ticket.bookingId}|${ticket.pnr}|${ticket.route.from}-${ticket.route.to}`} size={132} />
                </div>
                <p className="text-xs text-[#64748B]">Show this QR code at the boarding point</p>
              </div>

              {/* ID Required */}
              <div className="flex items-start gap-3 p-4 border bg-amber-50 border-amber-200 rounded-xl">
                <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">ID Required</p>
                  <p className="text-xs text-amber-600 mt-0.5">Carry a valid government-issued photo ID during the journey.</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button onClick={handleDownloadTicket} className="w-full flex items-center justify-center gap-2 h-12 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dark transition-colors shadow-md shadow-orange-500/20">
                  <Download size={18} />
                  <span>Download Ticket</span>
                </button>
                <button onClick={handleDownloadTicket} className="w-full flex items-center justify-center gap-2 h-12 bg-white text-[#0F172A] text-sm font-semibold rounded-xl border border-[#E2E8F0] hover:bg-surface transition-colors">
                  <Printer size={18} />
                  <span>Print Ticket</span>
                </button>
                <button onClick={handleShareTicket} className="w-full flex items-center justify-center gap-2 h-12 bg-white text-[#0F172A] text-sm font-semibold rounded-xl border border-[#E2E8F0] hover:bg-surface transition-colors">
                  <Share2 size={18} />
                  <span>Share Ticket</span>
                </button>
              </div>

              {/* Cancel Booking */}
              {bData.status !== "cancelled" && (
                <Link
                  to={`/bookings/${bData.id || "1"}/cancel`}
                  className="w-full flex items-center justify-center gap-2 h-12 text-[#EF4444] text-sm font-semibold rounded-xl border-2 border-[#EF4444]/30 hover:bg-[#EF4444]/5 transition-colors"
                >
                  <X size={18} />
                  <span>Cancel Booking</span>
                </Link>
              )}

              {/* Help */}
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5">
                <h4 className="text-sm font-bold text-[#0F172A] mb-2">Need Help?</h4>
                <p className="text-xs text-[#64748B] mb-3">Contact our support team for any queries regarding your booking.</p>
                <button className="w-full h-10 text-sm font-semibold text-[#FF6B00] border border-[#FF6B00] rounded-xl hover:bg-[#FF6B00]/5 transition-colors">
                  Contact Support
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBox({ label, value, copyable }) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <p className="text-sm font-bold text-[#0F172A]">{value}</p>
        {copyable && (
          <button className="p-1 text-[#64748B] hover:text-[#FF6B00] transition-colors">
            <Copy size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function PaymentRow({ label, value, className = "" }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[#64748B]">{label}</span>
      <span className={`text-sm font-semibold text-[#0F172A] ${className}`}>{value}</span>
    </div>
  );
}
