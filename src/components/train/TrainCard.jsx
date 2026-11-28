import { Train as TrainIcon } from "lucide-react";

function avlColor(status) {
  if (status === "AVAILABLE" || status === "CNF") return "text-green-600";
  if (status === "RAC") return "text-amber-500";
  if (status === "WL") return "text-red-500";
  return "text-green-600";
}

export default function TrainCard({ train, onSelect }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:border-primary/30 transition-all">
      <div className="p-4 md:p-5">
        
        {/* Route Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          
          <div className="flex items-start gap-3 w-full md:w-auto flex-1">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <TrainIcon size={18} className="text-white" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-start justify-between">
                
                {/* Departure */}
                <div className="text-left">
                  <p className="text-base md:text-xl font-extrabold text-secondary">{train.dep}</p>
                  <p className="text-xs md:text-sm font-bold text-secondary mt-0.5">{train.depCode}</p>
                </div>

                {/* Duration line */}
                <div className="flex-1 flex flex-col items-center px-2 pt-1 md:pt-2">
                  <p className="text-[11px] md:text-xs text-gray-400 mb-1">{train.dur}</p>
                  <div className="flex items-center w-16 md:w-full">
                    <div className="flex-1 h-px bg-gray-300" />
                    <div className="mx-1 md:mx-2 text-gray-400"><TrainIcon size={12} className="md:w-4 md:h-4" /></div>
                    <div className="flex-1 h-px bg-gray-300" />
                  </div>
                </div>

                {/* Arrival */}
                <div className="text-right">
                  <p className="text-base md:text-xl font-extrabold text-secondary">{train.arr}</p>
                  <p className="text-xs md:text-sm font-bold text-secondary mt-0.5">{train.arrCode}</p>
                </div>

              </div>
            </div>
          </div>
          
        </div>

        {/* Train Name + Amenities */}
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 mt-3 md:mt-4 pl-0 md:pl-14">
          <div className="flex items-center gap-2">
            <div>
              <p className="text-sm font-bold text-secondary">{train.trainName}</p>
              <p className="text-xs text-gray-400">{train.trainNumber} • Runs on: {train.runningDays?.join(", ") || "Daily"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-3 md:ml-auto flex-wrap">
            {train.tags?.map((t, i) => (
              <span key={i} className={`flex items-center gap-1 text-[11px] md:text-xs font-bold px-2 py-0.5 rounded-full ${t === "Cheapest" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                {t === "Cheapest" ? "💰" : "⚡"} {t}
              </span>
            ))}
          </div>
        </div>

        {/* Class Availability */}
        <div className="flex items-center gap-2 md:gap-3 mt-3 md:mt-4 pl-0 md:pl-14 overflow-x-auto scrollbar-hide">
          {train.availableClasses?.map((cls, idx) => {
            // Apply slight price multiplier for premium classes to make UI look real
            let priceMult = 1;
            if(cls === "3A") priceMult = 2.5;
            else if(cls === "2A") priceMult = 3.8;
            else if(cls === "1A") priceMult = 5;
            else if(cls === "CC") priceMult = 1.8;
            
            const classPrice = Math.floor(train.baseFare * priceMult);
            const avlData = train.availability || { status: "AVAILABLE", seats: 20 };
            // Slightly offset seats for each class for variety
            const classSeats = Math.max(1, avlData.seats - (idx * 3));

            return (
              <button
                key={cls}
                onClick={() => onSelect(train, { label: cls, price: classPrice })}
                className="flex-1 min-w-[90px] border border-gray-200 rounded-xl p-2 md:p-3 text-left md:text-center hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group"
              >
                <div className="flex flex-col md:flex-col md:items-center justify-between h-full">
                  <div className="flex items-center gap-1 md:justify-center w-full">
                    <p className="text-xs md:text-sm font-bold text-secondary group-hover:text-primary transition-colors">{cls}</p>
                    <span className="md:hidden text-xs font-semibold text-gray-600 ml-auto">₹{classPrice.toLocaleString()}</span>
                  </div>
                  <p className="hidden md:block text-sm font-bold text-secondary mt-1 group-hover:text-primary transition-colors">₹{classPrice.toLocaleString()}</p>
                  <p className={`text-[11px] md:text-xs font-semibold mt-0.5 md:mt-1 ${avlColor(avlData.status)}`}>
                    {avlData.status === "AVAILABLE" ? `AVL ${classSeats}` : `${avlData.status} ${classSeats}`}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
        
      </div>
    </div>
  );
}
