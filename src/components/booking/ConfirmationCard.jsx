import { Star, MapPin, Clock, Users, Armchair, Bus, Mail } from "lucide-react";

export default function BookingCard({ bus, route, selectedSeats, passengers, contact }) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(0,0,0,0.06)] border border-gray-100 overflow-hidden">
      {/* Operator header */}
      <div className="p-4 md:p-5 pb-0 md:pb-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-secondary to-secondary-light flex items-center justify-center text-white font-bold text-xs shadow-md">
              {bus.logo}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-secondary text-[15px]">{route.from} → {route.to}</h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">{bus.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2.5 py-1 rounded-lg">
            <Star size={12} className="fill-green-600 text-green-600" />
            <span className="text-xs font-bold">{bus.rating}</span>
          </div>
        </div>
      </div>

      {/* Time section */}
      <div className="px-4 md:px-5 pb-4 md:pb-5">
        <div className="flex items-start justify-between gap-2">
          {/* Departure */}
          <div className="text-left min-w-0">
            <p className="text-xl font-extrabold text-secondary leading-tight">
              {bus.departure.time}
            </p>
            <p className="text-[11px] text-gray-500 mt-1 font-medium">{route.date}</p>
            <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">
              {bus.departure.location}
            </p>
          </div>

          {/* Duration line */}
          <div className="flex flex-col items-center shrink-0 pt-1 px-1">
            <span className="text-[10px] text-gray-400 font-semibold tracking-wide mb-1.5">
              {bus.duration}
            </span>
            <div className="relative w-20 md:w-28 h-[2px] bg-gray-200 rounded-full">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-green-500 border-2 border-white shadow-sm" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary border-2 border-white shadow-sm" />
            </div>
            <span className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-0.5">
              <Clock size={9} />
              Non Stop
            </span>
          </div>

          {/* Arrival */}
          <div className="text-right min-w-0">
            <p className="text-xl font-extrabold text-secondary leading-tight">
              {bus.arrival.time}
            </p>
            <p className="text-[11px] text-gray-500 mt-1 font-medium">{route.date}</p>
            <p className="text-[11px] text-gray-400 mt-0.5 leading-snug">
              {bus.arrival.location}
            </p>
          </div>
        </div>

        {/* Detail row */}
        <div className="flex items-center gap-0 mt-4 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
          <div className="flex-1 px-3 py-2.5 border-r border-gray-100">
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Travellers</p>
            <p className="text-xs font-bold text-secondary mt-0.5 flex items-center gap-1">
              <Users size={12} className="text-primary" />
              {passengers.length} Adult{passengers.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex-1 px-3 py-2.5 border-r border-gray-100">
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Seats</p>
            <p className="text-xs font-bold text-secondary mt-0.5 flex items-center gap-1">
              <Armchair size={12} className="text-primary" />
              {selectedSeats.map((s) => s.label).join(", ")}
            </p>
          </div>
          <div className="flex-1 px-3 py-2.5">
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Bus Type</p>
            <p className="text-xs font-bold text-secondary mt-0.5 flex items-center gap-1">
              <Bus size={12} className="text-primary" />
              {bus.type}
            </p>
          </div>
        </div>

        {/* Success alert */}
        <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3 flex items-start gap-2.5">
          <Mail size={16} className="text-green-600 shrink-0 mt-0.5" />
          <p className="text-xs text-green-700 leading-relaxed">
            Your ticket is confirmed and sent to your email{" "}
            <span className="font-semibold text-green-800">{contact?.email || "your registered email"}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
