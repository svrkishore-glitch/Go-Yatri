import { Users } from "lucide-react";

export default function PassengerList({ passengers, selectedSeats }) {
  // Fallback passengers if none passed
  const paxList =
    passengers && passengers.length > 0
      ? passengers
      : [
          { name: "Rahul Sharma", gender: "male", age: "28" },
          { name: "Neha Singh", gender: "female", age: "26" },
        ];

  const seatList = selectedSeats && selectedSeats.length > 0 ? selectedSeats : [];

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
      <h3 className="font-bold text-secondary text-sm mb-3 flex items-center gap-2">
        <Users size={16} className="text-primary" />
        Passenger Details
      </h3>

      <div className="space-y-2">
        {paxList.map((p, i) => {
          const genderLabel = p.gender
            ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1)
            : "—";
          const ageLabel = p.age ? `${p.age} Yrs` : "—";
          const seatLabel = seatList[i]?.label || (i === 0 ? "10" : "11");

          return (
            <div
              key={i}
              className="flex items-center justify-between p-3 bg-gray-50/80 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {/* Avatar circle */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {p.name ? p.name.charAt(0).toUpperCase() : "P"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary leading-tight">
                    {p.name || `Passenger ${i + 1}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {genderLabel}, {ageLabel}
                  </p>
                </div>
              </div>
              <span className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-bold rounded-lg">
                Seat {seatLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
