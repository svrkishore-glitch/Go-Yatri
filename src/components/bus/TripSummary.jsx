import { MapPin, Calendar, Clock, Star, Pencil, Users, Armchair } from "lucide-react";

export default function TripSummary({ bus, route, selectedSeats = [], onEdit }) {
  if (!bus) return null;

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-secondary text-sm">Trip Summary</h3>
        {onEdit && (
          <button onClick={onEdit} className="flex items-center gap-1 text-primary text-xs font-semibold hover:underline">
            <Pencil size={12} />
            Edit
          </button>
        )}
      </div>

      <div className="space-y-3">
        {/* Operator */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-secondary to-secondary-light flex items-center justify-center text-white font-bold text-[9px] leading-tight text-center px-1">
            {bus.logo}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-secondary text-sm">{bus.name}</p>
              <div className="flex items-center gap-0.5 bg-green-50 text-green-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                <Star size={9} className="fill-green-600 text-green-600" />
                {bus.rating}
              </div>
            </div>
            <p className="text-xs text-gray-500">{bus.type}</p>
          </div>
        </div>

        {/* Times */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg font-extrabold text-secondary">{bus.departure.time}</p>
            <p className="text-[11px] text-gray-500 mt-0.5">{route.date}</p>
            <p className="text-[11px] text-gray-400">{bus.departure.location}</p>
          </div>
          <div className="flex flex-col items-center pt-1.5 px-2">
            <span className="text-[10px] text-gray-400 font-medium">{bus.duration}</span>
            <div className="relative w-16 h-[2px] bg-gray-200 my-1.5">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gray-400" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-gray-400" />
            </div>
            <span className="text-[10px] text-gray-400">Non Stop</span>
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-secondary">{bus.arrival.time}</p>
            <p className="text-[11px] text-gray-500 mt-0.5">{route.date}</p>
            <p className="text-[11px] text-gray-400">{bus.arrival.location}</p>
          </div>
        </div>

        {/* Boarding & Dropping Points */}
        <div className="border-t border-gray-100 pt-3 space-y-2">
          <div className="flex items-start gap-2">
            <MapPin size={14} className="text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] text-gray-500">Boarding Point</p>
              <p className="text-xs font-medium text-secondary">{route.fromFull || bus.departure.location}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={14} className="text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-[11px] text-gray-500">Dropping Point</p>
              <p className="text-xs font-medium text-secondary">{route.toFull || bus.arrival.location}</p>
            </div>
          </div>
        </div>

        {/* Travellers */}
        <div className="flex items-center gap-2 text-sm">
          <Users size={14} className="text-gray-400" />
          <div>
            <p className="text-[11px] text-gray-500">Travelers</p>
            <p className="text-xs font-medium text-secondary">{route.travelers || selectedSeats.length} Adults</p>
          </div>
        </div>

        {/* Selected Seats */}
        {selectedSeats.length > 0 && (
          <div className="border-t border-gray-100 pt-3">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-600 font-semibold">Selected Seats</p>
              <button className="flex items-center gap-1 text-primary text-[11px] font-semibold hover:underline">
                <Pencil size={10} />
                Edit Seats
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-1">
              {selectedSeats.map((s) => (
                <span key={s.id} className="px-2.5 py-1 bg-primary/10 text-primary text-xs font-bold rounded-lg">
                  {s.label}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-gray-500">{selectedSeats.length} Seats Selected</p>
          </div>
        )}
      </div>
    </div>
  );
}
