import { Users } from "lucide-react";

export default function TravellerInput({ travelers, setTravelers }) {
  return (
    <div className="flex flex-col px-4 py-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group border-t md:border-t-0 md:border-l border-dashed border-gray-200 relative">
      <label htmlFor="travelerSelect" className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5 cursor-pointer">
        <Users size={12} className="text-gray-400 group-hover:text-primary transition-colors" /> Travelers
      </label>
      <div className="flex items-baseline gap-1 pointer-events-none">
        <span className="text-xl md:text-3xl font-extrabold text-gray-900">{travelers}</span>
        <span className="text-base md:text-xl font-bold text-gray-900">{travelers > 1 ? "Travelers" : "Traveler"}</span>
      </div>
      <p className="text-xs text-gray-400 mt-1 font-medium pointer-events-none">Economy</p>
      
      <select 
        id="travelerSelect"
        value={travelers}
        onChange={(e) => setTravelers(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      >
        {[1, 2, 3, 4, 5, 6].map(num => (
          <option key={num} value={num}>{num} Traveler{num > 1 ? 's' : ''}</option>
        ))}
      </select>
    </div>
  );
}
