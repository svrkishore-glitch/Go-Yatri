import { Plane, Luggage, UtensilsCrossed, ArmchairIcon } from "lucide-react";

export default function FlightCard({ flight, onSelect }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:border-primary/30 transition-all group">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
        
        {/* Logo and Mobile Header */}
        <div className="flex items-start gap-3 w-full md:w-auto">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center text-lg md:text-2xl shrink-0 bg-gray-100">
            {flight.logo}
          </div>
          <div className="md:hidden flex-1">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-base font-extrabold text-secondary">{flight.dep}</p>
                <p className="text-xs font-semibold text-secondary">{flight.depCode}</p>
                <p className="text-[11px] text-gray-500">{flight.depFull}</p>
              </div>
              <div className="flex flex-col items-center px-2 pt-1">
                <p className="text-[11px] text-gray-400">{flight.dur}</p>
                <div className="flex items-center w-12 my-0.5">
                  <div className="flex-1 h-px bg-gray-300" />
                  <Plane size={10} className="text-gray-400 mx-0.5" />
                  <div className="flex-1 h-px bg-gray-300" />
                </div>
                <p className="text-[11px] text-green-500 font-semibold">{flight.stops}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-extrabold text-secondary">{flight.arr}</p>
                <p className="text-xs font-semibold text-secondary">{flight.arrCode}</p>
                <p className="text-[11px] text-gray-500">{flight.arrFull}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-secondary mt-1">{flight.airline}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                { icon: <Luggage size={12} />, text: flight.baggage },
                { icon: <UtensilsCrossed size={12} />, text: flight.meal },
                { icon: <ArmchairIcon size={12} />, text: flight.seat },
                { icon: <span className="text-[10px]">🔄</span>, text: flight.refund || 'Refundable' },
              ].map((t, i) => (
                <span key={i} className="flex items-center gap-1 text-[11px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">
                  {t.icon} {t.text}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Flight Info */}
        <div className="hidden md:block flex-1">
          <div className="flex items-center gap-8 mb-2">
            <div>
              <p className="text-xl font-extrabold text-secondary">{flight.dep}</p>
              <p className="text-sm font-semibold text-secondary">{flight.depCode}</p>
              <p className="text-xs text-gray-500">{flight.depFull}</p>
            </div>
            <div className="flex-1 flex flex-col items-center px-4">
              <p className="text-xs font-medium text-gray-500 mb-1">{flight.dur}</p>
              <div className="flex items-center w-full">
                <div className="flex-1 h-px bg-gray-300" />
                <Plane size={14} className="text-gray-400 mx-2" />
                <div className="flex-1 h-px bg-gray-300" />
              </div>
              <p className="text-xs font-semibold text-green-500 mt-1">{flight.stops}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-extrabold text-secondary">{flight.arr}</p>
              <p className="text-sm font-semibold text-secondary">{flight.arrCode}</p>
              <p className="text-xs text-gray-500">{flight.arrFull}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-secondary">{flight.airline}</span>
            <span className="w-1 h-1 rounded-full bg-gray-300" />
            <div className="flex gap-3">
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Luggage size={12} />
                {flight.baggage}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <UtensilsCrossed size={12} />
                {flight.meal}
              </span>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <ArmchairIcon size={12} />
                {flight.seat}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing & Classes (Both Mobile & Desktop) */}
        <div className="flex w-full md:w-auto gap-2 md:gap-3 shrink-0 mt-2 md:mt-0">
          {[
            { label: "Economy", price: flight.eco, seats: flight.ecoSeats },
            { label: "Premium", price: flight.prem, seats: flight.premSeats },
            { label: "Business", price: flight.biz, seats: flight.bizSeats },
          ].map(({ label, price, seats }) => (
            price ? (
              <button
                key={label}
                onClick={() => onSelect(flight, label)}
                className="flex-1 md:w-[120px] border border-gray-200 rounded-xl p-2 md:p-3 text-center hover:border-primary hover:bg-primary/5 transition-all"
              >
                <p className="text-[10px] md:text-xs text-gray-500 mb-0.5 md:mb-1">{label}</p>
                <p className="text-sm md:text-base font-bold text-secondary">₹{price.toLocaleString()}</p>
                <p className={`text-[10px] md:text-xs font-semibold mt-0.5 ${seats <= 3 ? "text-orange-500" : "text-green-600"}`}>
                  {seats} seats left
                </p>
              </button>
            ) : null
          ))}
        </div>
      </div>
    </div>
  );
}
