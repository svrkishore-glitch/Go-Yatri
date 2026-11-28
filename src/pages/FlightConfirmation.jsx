import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2, Download, Share2, Copy, Check, Home,
  Plane, Users, Luggage, QrCode,
  Ticket, ChevronDown, ChevronUp
} from "lucide-react";
import toast from "react-hot-toast";
import {
  buildTicketPayload,
  downloadBlob,
  generateTicketPdf,
  getTicketFilename,
  shareTicketPdf,
} from "../services/tickets/pdfTicketService";

import TicketQRCode from "../components/tickets/TicketQRCode";

// ─── Printable ticket component ───────────────────────────────
function PrintableTicket({ booking, flight, passengers, selectedClass, fareBreakdown }) {
  const bookingId = booking?.bookingId || "GYF000000";
  const pnr       = booking?.pnr       || "FL000000";

  return (
    <div id="flight-ticket" className="bg-white font-sans" style={{ width: "700px", margin: "0 auto" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#FF5C00,#E64500)", padding: "20px 24px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ color:"#fff", fontWeight:900, fontSize:"22px", letterSpacing:"-0.5px" }}>GoYatri</div>
          <div style={{ color:"rgba(255,255,255,0.7)", fontSize:"11px" }}>Your Smart Travel Partner</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ color:"rgba(255,255,255,0.7)", fontSize:"10px" }}>BOARDING PASS</div>
          <div style={{ color:"#fff", fontWeight:800, fontSize:"18px", letterSpacing:"2px" }}>E-TICKET</div>
        </div>
      </div>

      {/* Flight route */}
      <div style={{ background:"#1A2E5A", padding:"20px 24px", display:"flex", alignItems:"center", gap:"16px" }}>
        <div style={{ textAlign:"center" }}>
          <div style={{ color:"#fff", fontWeight:900, fontSize:"32px" }}>{flight?.depCode}</div>
          <div style={{ color:"rgba(255,255,255,0.6)", fontSize:"11px" }}>{flight?.depFull?.substring(0,20)}</div>
          <div style={{ color:"#fff", fontWeight:700, fontSize:"18px", marginTop:"4px" }}>{flight?.dep}</div>
        </div>
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:"4px" }}>
          <div style={{ color:"rgba(255,255,255,0.5)", fontSize:"11px" }}>{flight?.dur}</div>
          <div style={{ width:"100%", display:"flex", alignItems:"center", gap:"4px" }}>
            <div style={{ flex:1, height:"1px", background:"rgba(255,255,255,0.3)" }}/>
            <div style={{ color:"white", fontSize:"18px" }}>✈</div>
            <div style={{ flex:1, height:"1px", background:"rgba(255,255,255,0.3)" }}/>
          </div>
          <div style={{ color:"rgba(255,255,255,0.6)", fontSize:"10px" }}>{flight?.stops}</div>
        </div>
        <div style={{ textAlign:"center" }}>
          <div style={{ color:"#fff", fontWeight:900, fontSize:"32px" }}>{flight?.arrCode}</div>
          <div style={{ color:"rgba(255,255,255,0.6)", fontSize:"11px" }}>{flight?.arrFull?.substring(0,20)}</div>
          <div style={{ color:"#fff", fontWeight:700, fontSize:"18px", marginTop:"4px" }}>{flight?.arr}</div>
        </div>
      </div>

      {/* Booking info + QR */}
      <div style={{ padding:"20px 24px", display:"flex", gap:"24px", borderBottom:"1px dashed #e5e7eb" }}>
        <div style={{ flex:1 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px" }}>
            {[
              ["Booking ID", bookingId],
              ["PNR", pnr],
              ["Airline", flight?.airline],
              ["Flight", flight?.flightNumber],
              ["Class", selectedClass],
              ["Date", booking?.journeyDate || ""],
              ["Baggage", flight?.baggage],
              ["Meal", flight?.meal],
            ].map(([l,v]) => (
              <div key={l}>
                <div style={{ fontSize:"9px", color:"#9ca3af", fontWeight:600, textTransform:"uppercase", marginBottom:"2px" }}>{l}</div>
                <div style={{ fontSize:"12px", color:"#1a2e5a", fontWeight:700 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"8px" }}>
          <TicketQRCode value={bookingId} size={110}/>
          <div style={{ fontSize:"9px", color:"#9ca3af", textAlign:"center" }}>Scan at check-in</div>
        </div>
      </div>

      {/* Passengers */}
      <div style={{ padding:"16px 24px", borderBottom:"1px dashed #e5e7eb" }}>
        <div style={{ fontSize:"10px", color:"#9ca3af", fontWeight:700, textTransform:"uppercase", marginBottom:"10px" }}>Passengers</div>
        {passengers?.map((p, i) => (
          <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #f3f4f6" }}>
            <div style={{ fontSize:"12px", color:"#1a2e5a", fontWeight:600 }}>
              {p.title} {p.firstName} {p.lastName}
            </div>
            <div style={{ fontSize:"11px", color:"#6b7280" }}>
              {p.passengerType || "Adult"} · Seat {i+1}A
            </div>
          </div>
        ))}
      </div>

      {/* Fare */}
      <div style={{ padding:"16px 24px", display:"flex", justifyContent:"space-between", background:"#f9fafb" }}>
        <div>
          <div style={{ fontSize:"10px", color:"#9ca3af", fontWeight:600, marginBottom:"4px" }}>AMOUNT PAID</div>
          <div style={{ fontSize:"22px", color:"#FF5C00", fontWeight:900 }}>₹{fareBreakdown?.total?.toLocaleString("en-IN")}</div>
          <div style={{ fontSize:"10px", color:"#9ca3af" }}>Inclusive of all taxes</div>
        </div>
        <div style={{ textAlign:"right" }}>
          <div style={{ fontSize:"10px", color:"#9ca3af" }}>Status</div>
          <div style={{ fontSize:"14px", color:"#22c55e", fontWeight:700, marginTop:"4px" }}>✓ CONFIRMED</div>
          <div style={{ fontSize:"9px", color:"#9ca3af", marginTop:"4px" }}>Powered by GoYatri</div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Confirmation Page ────────────────────────────────────
export default function FlightConfirmation() {
  const nav  = useNavigate();
  const { state } = useLocation();
  // Resilient extraction: check state first, fallback to booking object fields
  const sBooking = state?.booking || {};
  const flight    = state?.flight || sBooking.flightDetails || {};
  const passengers = state?.passengers || sBooking.passengers || [];
  const selectedClass = state?.selectedClass || sBooking.cabinClass || sBooking.searchParams?.cabinClass || "Economy";
  const searchParams = state?.searchParams || sBooking.searchParams || {};
  const fareBreakdown = state?.fareBreakdown || sBooking.payment || {};

  const booking = sBooking;
  const bookingId = booking?.bookingId || "GYF" + Math.random().toString(36).substring(2,9).toUpperCase();
  const pnr       = booking?.pnr       || "FL" + Math.random().toString(36).substring(2,8).toUpperCase();

  const [copied, setCopied]           = useState(false);
  const [showPassengers, setShowPassengers] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const ticketPayload = buildTicketPayload({
    mode: "Flight",
    bookingId,
    pnr,
    operator: flight?.airline,
    vehicleType: selectedClass,
    route: {
      from: flight?.depCode,
      to: flight?.arrCode,
      date: booking?.journeyDate || searchParams?.date,
    },
    departure: {
      time: flight?.dep,
      location: flight?.depFull,
      terminal: flight?.depTerminal,
    },
    arrival: {
      time: flight?.arr,
      location: flight?.arrFull,
      terminal: flight?.arrTerminal,
    },
    duration: flight?.dur,
    passengers,
    seats: passengers.map((_, index) => `${index + 1}A`),
    fare: {
      baseFare: fareBreakdown?.baseFare || fareBreakdown?.ticketSubtotal,
      convenienceFee: fareBreakdown?.convenienceFee || 0,
      gst: fareBreakdown?.gst || 0,
      discount: fareBreakdown?.discount || 0,
      total: fareBreakdown?.total || booking?.payment?.total || booking?.amount,
    },
    contact: booking?.contact || {},
    details: {
      airline: flight?.airline,
      flightNumber: flight?.flightNumber,
      baggage: flight?.baggage,
      meal: flight?.meal,
      depTerminal: flight?.depTerminal,
      arrTerminal: flight?.arrTerminal,
    },
  });

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(`Booking ID: ${bookingId} | PNR: ${pnr}`); }
    catch { /* silent */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = generateTicketPdf(ticketPayload);
      downloadBlob(blob, getTicketFilename(ticketPayload));
      toast.success("Ticket PDF downloaded");
    } catch {
      toast.error("Unable to download ticket");
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      const result = await shareTicketPdf(ticketPayload);
      if (result === "downloaded") toast.success("Sharing is unavailable here, so the PDF was downloaded");
      else toast.success("Ticket ready to share");
    } catch (error) {
      if (error?.name !== "AbortError") toast.error("Unable to share ticket");
    }
  };

  const total = fareBreakdown?.total || booking?.payment?.total || 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-[#F5F7FA] to-[#F5F7FA]">
      {/* Hidden printable ticket */}
      <div className="hidden">
        <PrintableTicket booking={booking} flight={flight} passengers={passengers}
          selectedClass={selectedClass} fareBreakdown={fareBreakdown}/>
      </div>

      {/* Success hero */}
      <div className="bg-gradient-to-b from-emerald-50 to-transparent pt-10 pb-4 px-4">
        <div className="max-w-2xl mx-auto text-center">
          {/* Animated checkmark */}
          <div className="relative inline-block mb-5">
            <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center animate-[success-pop_0.5s_ease-out]">
              <CheckCircle2 size={52} className="text-emerald-500" strokeWidth={2}/>
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-emerald-300/40 animate-ping"/>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-emerald-800 mb-2 tracking-tight">Booking Confirmed! 🎉</h1>
          <p className="text-sm text-gray-500 mb-6">Your flight is booked. Have a great journey!</p>

          {/* Booking ID card */}
          <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(0,0,0,0.07)] border border-gray-100 px-5 py-4 flex items-center justify-between max-w-sm mx-auto mb-6">
            <div>
              <p className="text-xs text-gray-400 mb-1">Booking ID</p>
              <p className="text-xl font-extrabold text-emerald-600 tracking-wider">{bookingId}</p>
              <p className="text-xs text-gray-500 mt-0.5">PNR: <span className="font-bold text-gray-700">{pnr}</span></p>
            </div>
            <button onClick={handleCopy} className="p-2.5 rounded-xl bg-gray-50 hover:bg-emerald-50 border border-gray-200 hover:border-emerald-300 transition-all">
              {copied ? <Check size={18} className="text-emerald-500"/> : <Copy size={18} className="text-gray-400"/>}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 pb-10">
        <div className="flex flex-col lg:flex-row gap-5">
          {/* Left: main content */}
          <div className="flex-1 space-y-4">
            {/* Flight details card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-[#1A2E5A] px-5 py-4 flex items-center gap-3">
                <div className="text-3xl">{flight?.logo || "✈️"}</div>
                <div className="flex-1">
                  <p className="text-white font-bold">{flight?.airline} · {flight?.flightNumber}</p>
                  <p className="text-white/60 text-xs">{selectedClass} Class</p>
                </div>
                <div className="text-right">
                  <div className="px-3 py-1 bg-emerald-500 rounded-full text-white text-xs font-bold">✓ CONFIRMED</div>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-2xl md:text-3xl font-extrabold text-secondary">{flight?.dep}</p>
                    <p className="text-sm font-bold text-gray-600">{flight?.depCode}</p>
                    <p className="text-xs text-gray-400">{flight?.depFull}</p>
                    {flight?.depTerminal && <p className="text-xs text-primary font-semibold">{flight.depTerminal}</p>}
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <p className="text-xs text-gray-400">{flight?.dur}</p>
                    <div className="flex items-center w-full my-1">
                      <div className="flex-1 h-px bg-gray-200"/>
                      <Plane size={14} className="text-gray-400 mx-2"/>
                      <div className="flex-1 h-px bg-gray-200"/>
                    </div>
                    <p className={`text-xs font-semibold ${flight?.stopCount===0?"text-emerald-500":"text-amber-500"}`}>
                      {flight?.stops}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl md:text-3xl font-extrabold text-secondary">{flight?.arr}</p>
                    <p className="text-sm font-bold text-gray-600">{flight?.arrCode}</p>
                    <p className="text-xs text-gray-400">{flight?.arrFull}</p>
                    {flight?.arrTerminal && <p className="text-xs text-primary font-semibold">{flight.arrTerminal}</p>}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Luggage size={12}/>{flight?.baggage}</span>
                  <span className="flex items-center gap-1">🍽 {flight?.meal}</span>
                  <span className="flex items-center gap-1">✈️ {flight?.aircraft || "Airbus A320"}</span>
                  <span className="flex items-center gap-1">🔄 {flight?.refund}</span>
                </div>
              </div>
            </div>

            {/* Passengers */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <button onClick={()=>setShowPassengers(!showPassengers)}
                className="w-full flex items-center justify-between px-5 py-4 text-left">
                <h3 className="text-sm font-bold text-secondary flex items-center gap-2">
                  <Users size={16} className="text-primary"/>{passengers.length} Passenger{passengers.length>1?"s":""}
                </h3>
                {showPassengers ? <ChevronUp size={16} className="text-gray-400"/> : <ChevronDown size={16} className="text-gray-400"/>}
              </button>
              {showPassengers && (
                <div className="px-5 pb-5 space-y-2">
                  {passengers.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">{i+1}</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-secondary">{p.title} {p.firstName} {p.lastName}</p>
                        <p className="text-xs text-gray-400 capitalize">{p.type||"Adult"} · {p.gender||"—"} · Seat {i+1}A</p>
                      </div>
                      {p.idType && <p className="text-xs text-gray-400">{p.idType}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Info notices */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
              <p className="text-xs font-bold text-amber-800 mb-2">⚠️ Important Information</p>
              {[
                "Arrive at the airport at least 2 hours before departure.",
                "Carry a valid government-issued photo ID matching your booking.",
                "Web check-in opens 48 hours before departure.",
                "Baggage allowance: " + (flight?.baggage || "15 kg") + " check-in.",
              ].map((t,i) => <p key={i} className="text-xs text-amber-700">• {t}</p>)}
            </div>
          </div>

          {/* Right: QR + actions */}
          <div className="lg:w-[300px] shrink-0 space-y-4">
            {/* QR Ticket card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-center">
              <div className="flex items-center gap-2 justify-center mb-4">
                <QrCode size={16} className="text-primary"/>
                <p className="text-sm font-bold text-secondary">E-Ticket QR Code</p>
              </div>
              <div className="flex justify-center mb-3">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <TicketQRCode value={bookingId} size={140}/>
                </div>
              </div>
              <p className="text-xs text-gray-400 mb-1">Scan at airport check-in counter</p>
              <p className="text-xs font-bold text-primary">{bookingId}</p>
            </div>

            {/* Fare summary */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="text-sm font-bold text-secondary mb-3">Payment Summary</h3>
              <div className="space-y-2 text-sm mb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Base Fare</span>
                  <span>₹{(fareBreakdown?.baseFare || fareBreakdown?.ticketSubtotal || 0).toLocaleString("en-IN")}</span>
                </div>
                {(fareBreakdown?.convenienceFee > 0 || fareBreakdown?.serviceFee > 0) && (
                  <div className="flex justify-between text-gray-600">
                    <span>Convenience Fee</span>
                    <span>₹{(fareBreakdown?.convenienceFee || fareBreakdown?.serviceFee).toLocaleString("en-IN")}</span>
                  </div>
                )}
                {fareBreakdown?.gst > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>GST</span>
                    <span>₹{fareBreakdown.gst.toLocaleString("en-IN")}</span>
                  </div>
                )}
                {(fareBreakdown?.discount || 0) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>-₹{fareBreakdown.discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-secondary">
                  <span>Amount Paid</span>
                  <span className="text-primary">₹{(total || 0).toLocaleString("en-IN")}</span>
                </div>
              </div>
              <div className="bg-emerald-50 rounded-xl px-3 py-2">
                <p className="text-xs font-semibold text-emerald-700">🏷 {Math.floor(total/100)} GoYatri Coins Earned!</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2.5">
              <button onClick={handleDownload}
                className="w-full py-3 bg-primary text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary-dark transition-colors shadow-md shadow-primary/20">
                <Download size={17}/>
                {downloading ? "Preparing PDF..." : "Download E-Ticket"}
              </button>
              <button onClick={handleShare}
                className="w-full py-3 bg-white border border-gray-200 text-secondary font-semibold rounded-xl flex items-center justify-center gap-2 hover:border-primary/40 transition-colors">
                <Share2 size={17}/>Share Ticket
              </button>
              <button onClick={()=>nav("/bookings")}
                className="w-full py-3 bg-white border border-gray-200 text-secondary font-semibold rounded-xl flex items-center justify-center gap-2 hover:border-primary/40 transition-colors">
                <Ticket size={17}/>View My Bookings
              </button>
              <button onClick={()=>nav("/")}
                className="w-full py-3 border border-gray-200 text-gray-500 font-medium rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors text-sm">
                <Home size={15}/>Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 px-4 py-3 flex gap-2">
        <button onClick={handleDownload} className="flex-1 py-3 bg-primary text-white font-bold rounded-xl flex items-center justify-center gap-1.5 text-sm">
          <Download size={15}/>{downloading?"Preparing...":"Download"}
        </button>
        <button onClick={handleShare} className="flex-1 py-3 border border-gray-200 text-secondary font-semibold rounded-xl flex items-center justify-center gap-1.5 text-sm">
          <Share2 size={15}/>Share
        </button>
        <button onClick={()=>nav("/")} className="px-4 py-3 border border-gray-200 rounded-xl">
          <Home size={17} className="text-gray-500"/>
        </button>
      </div>
      <div className="lg:hidden h-24"/>

      <style>{`
        @keyframes success-pop { 0%{transform:scale(0.5);opacity:0} 60%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
      `}</style>
    </div>
  );
}
