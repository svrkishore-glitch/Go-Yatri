import { MapPin, Calendar, ArrowRight, Pencil, RefreshCw } from "lucide-react";


export default function SearchSummary({ route, onEditSearch }) {
  const from = route.from || "Select origin";
  const to = route.to || "Select destination";
  const date = route.date || "Select date";

  return (
    <>
      {/* Mobile Search Summary */}
      <div className="md:hidden mx-4 mt-3 mb-3">
        <div className="bg-gradient-to-r from-secondary to-secondary-light rounded-2xl p-4 text-white shadow-lg shadow-secondary/30">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-lg font-bold">
              <span>{from}</span>
              <ArrowRight size={16} className="text-white/70" />
              <span>{to}</span>
            </div>
            <button
              onClick={onEditSearch}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/15 backdrop-blur rounded-lg text-sm font-semibold text-white hover:bg-white/25 transition-all"
            >
              Edit Search
              <Pencil size={12} />
            </button>
          </div>
          <div className="flex items-center gap-3 text-sm text-white/80">
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              <span>{date}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Desktop Search Bar */}
      <div className="hidden md:block sticky top-0 z-40 bg-gradient-to-r from-secondary to-secondary-light">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            {/* From */}
            <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-[11px] text-white/60 font-medium mb-0.5">From</p>
              <p className="text-white font-bold text-sm">{from}</p>
              <p className="text-[11px] text-white/60">{route.fromFull || "Boarding city"}</p>
            </div>

            {/* Swap Icon */}
            <button className="w-9 h-9 bg-white/15 rounded-full flex items-center justify-center shrink-0 hover:bg-white/25 transition-all">
              <RefreshCw size={16} className="text-white" />
            </button>

            {/* To */}
            <div className="flex-1 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-[11px] text-white/60 font-medium mb-0.5">To</p>
              <p className="text-white font-bold text-sm">{to}</p>
              <p className="text-[11px] text-white/60">{route.toFull || "Dropping city"}</p>
            </div>

            {/* Journey Date */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
              <p className="text-[11px] text-white/60 font-medium mb-0.5">Journey Date</p>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-white/70" />
                <div>
                  <p className="text-white font-bold text-sm">{date}</p>
                  <p className="text-[11px] text-white/60">{route.day}</p>
                </div>
              </div>
            </div>



            {/* Edit Search */}
            <button
              onClick={onEditSearch}
              className="px-5 py-3 bg-white text-secondary font-semibold text-sm rounded-xl border border-white/20 hover:bg-gray-50 transition-all shrink-0"
            >
              Edit Search
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
