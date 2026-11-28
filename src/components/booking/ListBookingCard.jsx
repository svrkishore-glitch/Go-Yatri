import { Link } from "react-router-dom";
import { Bus, TrainFront, Plane, Calendar, Clock, MapPin } from "lucide-react";

const transportIcons = {
  bus: Bus,
  train: TrainFront,
  flight: Plane,
};

const statusStyles = {
  Confirmed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
  Completed: "bg-gray-100 text-gray-700 border-gray-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function ListBookingCard({ booking }) {
  const TransportIcon = transportIcons[booking.type?.toLowerCase()] || Bus;
  
  // Format the status string (e.g. "confirmed" -> "Confirmed")
  const status = booking.status ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1) : "Confirmed";
  const badgeStyle = statusStyles[status] || statusStyles.Confirmed;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:border-primary/20 transition-all duration-300 overflow-hidden group">
      {/* Mobile-first flex layout, switches to row on desktop */}
      <div className="flex flex-col md:flex-row md:items-center">
        
        {/* Left Section: Icon & Route */}
        <div className="flex-1 p-4 md:p-5 flex items-start md:items-center gap-4">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <TransportIcon size={24} className="text-primary" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">{booking.from}</h3>
              <span className="text-gray-400 text-sm shrink-0">→</span>
              <h3 className="text-base md:text-lg font-bold text-gray-900 truncate">{booking.to}</h3>
              
              {/* Mobile Status Badge */}
              <span className={`md:hidden ml-auto px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${badgeStyle}`}>
                {status}
              </span>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-gray-500 font-medium">
              <div className="flex items-center gap-1.5"><Calendar size={14} className="text-gray-400"/> {booking.date}</div>
              <span className="hidden md:inline text-gray-300">•</span>
              <div className="flex items-center gap-1.5"><Clock size={14} className="text-gray-400"/> {booking.time}</div>
              <span className="hidden md:inline text-gray-300">•</span>
              <div className="flex items-center gap-1.5 text-primary"><MapPin size={14}/> {booking.seatInfo}</div>
            </div>
          </div>
        </div>

        {/* Divider for Mobile */}
        <div className="w-full h-px bg-gray-100 md:hidden" />

        {/* Middle Section: Operator & PNR (Desktop & Mobile) */}
        <div className="p-4 md:p-5 md:w-48 shrink-0 flex md:flex-col justify-between md:justify-center items-center md:items-start md:border-l border-gray-100">
          <div>
            <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Operator</p>
            <p className="text-sm font-semibold text-gray-900 truncate max-w-[120px] md:max-w-full">{booking.operator || "GoYatri Travel"}</p>
          </div>
          <div className="text-right md:text-left md:mt-3">
            <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">PNR</p>
            <p className="text-xs md:text-sm font-bold text-gray-700">{booking.pnr || "PENDING"}</p>
          </div>
        </div>

        {/* Divider for Mobile */}
        <div className="w-full h-px bg-gray-100 md:hidden" />

        {/* Right Section: Price, Desktop Status & CTA */}
        <div className="p-4 md:p-5 md:w-56 shrink-0 flex flex-row md:flex-col justify-between items-center md:items-end gap-3 bg-gray-50/50 md:bg-transparent">
          <div className="flex flex-col md:items-end">
            {/* Desktop Status Badge */}
            <span className={`hidden md:inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border mb-2 ${badgeStyle}`}>
              {status}
            </span>
            <span className="text-lg md:text-xl font-extrabold text-gray-900">₹{booking.price || booking.total || 0}</span>
          </div>
          
          <Link
            to={`/bookings/${booking.id || booking.bookingId || "1"}`}
            className="px-5 py-2 md:w-full text-sm font-bold text-primary border-2 border-primary rounded-xl hover:bg-primary hover:text-white transition-all text-center"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
