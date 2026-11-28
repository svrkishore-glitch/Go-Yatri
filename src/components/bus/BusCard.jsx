import {
  Star,
  Wifi,
  BatteryCharging,
  Droplets,
  Snowflake,
  Armchair,
  Clock,
  MapPin,
  ChevronDown,
  Cookie,
} from "lucide-react";

const amenityIcons = {
  ac: Snowflake,
  wifi: Wifi,
  charging: BatteryCharging,
  blanket: Armchair,
  water: Droplets,
  snacks: Cookie,
};

export default function BusCard({ bus, onViewSeats }) {
  const maxIcons = 4;
  const amenities = Array.isArray(bus.amenities) ? bus.amenities : [];
  const visibleAmenities = amenities.slice(0, maxIcons);
  const extraCount = amenities.length - maxIcons;
  const price = Number(bus.price || bus.segmentPrice || 0);

  return (
    <div className="bg-white rounded-xl shadow-[0_1px_4px_rgba(0,0,0,0.08)] hover:shadow-md transition-shadow duration-200 border border-gray-100 overflow-hidden group">
      <div className="p-4 md:p-5 flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-center">
        
        {/* Left: Operator & Amenities */}
        <div className="w-full md:w-1/4 flex flex-col justify-center shrink-0">
          <div className="flex items-center gap-3 mb-1.5">
            <h3 className="font-bold text-gray-900 text-sm md:text-base line-clamp-1" title={bus.name}>{bus.name}</h3>
            <div className="flex items-center gap-1 bg-green-600 text-white px-1.5 py-0.5 rounded text-[10px] font-bold">
              <Star size={10} className="fill-white" />
              {bus.rating}
            </div>
          </div>
          <p className="text-xs text-gray-500 mb-2.5 truncate">{bus.type}</p>
          
          <div className="flex items-center gap-1.5">
            {visibleAmenities.map((amenity) => {
              const Icon = amenityIcons[amenity];
              if (!Icon) return null;
              return (
                <div key={amenity} className="text-gray-400 hover:text-gray-600 transition-colors" title={amenity}>
                  <Icon size={14} />
                </div>
              );
            })}
            {extraCount > 0 && <span className="text-[10px] text-gray-400 font-medium">+{extraCount}</span>}
          </div>
        </div>

        {/* Middle: Timing & Route */}
        <div className="flex-1 flex items-center justify-between w-full">
          {/* Departure */}
          <div className="text-left w-1/3">
            <p className="text-lg md:text-xl font-bold text-gray-900">{bus.departure.time}</p>
            <p className="text-xs text-gray-500 mt-0.5 truncate pr-2">{bus.departure.location}</p>
          </div>
          
          {/* Duration Line */}
          <div className="flex-1 flex flex-col items-center px-2">
            <span className="text-xs text-gray-500 font-medium mb-1">{bus.duration}</span>
            <div className="w-full relative flex items-center justify-center">
              <div className="h-[1px] w-full bg-gray-300 absolute" />
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400 absolute left-0" />
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400 absolute right-0" />
            </div>
          </div>

          {/* Arrival */}
          <div className="text-right w-1/3">
            <p className="text-lg md:text-xl font-bold text-gray-900">{bus.arrival.time}</p>
            <p className="text-xs text-gray-500 mt-0.5 truncate pl-2">{bus.arrival.location}</p>
          </div>
        </div>

        {/* Right: Price & CTA */}
        <div className="w-full md:w-[140px] flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 md:border-l border-dashed border-gray-200 pt-3 md:pt-0 md:pl-5 shrink-0">
          <div className="flex flex-col items-start md:items-end mb-0 md:mb-3">
            <p className="text-xs text-gray-500 mb-0.5 hidden md:block">Starting from</p>
            <p className="text-xl md:text-2xl font-extrabold text-gray-900">₹{price.toLocaleString("en-IN")}</p>
            <p className={`text-[10px] font-semibold mt-1 ${bus.seatsLeft <= 5 ? 'text-red-500' : 'text-green-600'}`}>
              {bus.seatsLeft} Seats Left
            </p>
          </div>
          <button
            onClick={() => onViewSeats(bus)}
            className="px-5 py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white font-bold text-sm rounded-lg transition-colors w-auto md:w-full"
          >
            SELECT SEATS
          </button>
        </div>

      </div>
    </div>
  );
}
