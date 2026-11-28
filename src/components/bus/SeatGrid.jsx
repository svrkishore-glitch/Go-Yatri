import Seat from "./Seat";

function renderSeatCell(seat, onSeatSelect) {
  if (!seat) {
    return <div className="w-12 h-12 rounded-lg md:w-14 md:h-14" />;
  }

  return <Seat seat={seat} onSelect={onSeatSelect} />;
}

export default function SeatGrid({ seats = [], onSeatSelect }) {
  const rows = [];
  for (let i = 0; i < seats.length; i += 4) {
    rows.push(seats.slice(i, i + 4));
  }

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-6">
      {/* Title + Legend */}
      <div className="flex flex-col gap-3 mb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-base font-bold text-secondary">Select Your Seats</h3>
          <p className="text-xs text-gray-500 mt-0.5">Click on available seat to select</p>
        </div>
        <div className="flex items-center gap-4 md:gap-5">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-white border-2 border-gray-200 rounded" />
            <span className="text-xs text-gray-600">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-primary" />
            <span className="text-xs text-gray-600">Selected</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-gray-200 rounded" />
            <span className="text-xs text-gray-600">Booked</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 border-2 border-pink-300 rounded bg-pink-50" />
            <span className="text-xs text-gray-600">Ladies Seat</span>
          </div>
        </div>
      </div>

      {/* Bus Layout */}
      <div className="max-w-sm mx-auto border border-gray-200 bg-gray-50 rounded-2xl">
        {/* Front of Bus */}
        <div className="py-2 text-center text-white bg-secondary rounded-t-2xl">
          <span className="text-xs font-semibold tracking-wide">Front of the Bus</span>
        </div>

        {/* Steering wheel */}
        <div className="flex justify-start pt-4 pb-2 pl-5">
          <div className="flex items-center justify-center w-8 h-8 border-2 border-gray-300 rounded-full">
            <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
          </div>
        </div>

        {/* Seats Grid */}
        <div className="px-4 pb-4 space-y-2 md:px-6">
          {rows.map((row, idx) => (
            <div key={idx} className="flex items-center justify-center gap-1.5">
              <div className="flex gap-1.5">
                {renderSeatCell(row[0], onSeatSelect)}
                {renderSeatCell(row[1], onSeatSelect)}
              </div>
              <div className="w-8 md:w-12" />
              <div className="flex gap-1.5">
                {renderSeatCell(row[2], onSeatSelect)}
                {renderSeatCell(row[3], onSeatSelect)}
              </div>
            </div>
          ))}
        </div>

        {/* Rear of Bus */}
        <div className="py-2 text-center text-gray-600 bg-gray-200 rounded-b-2xl">
          <span className="text-xs font-semibold tracking-wide">Rear of the Bus</span>
        </div>
      </div>
    </div>
  );
}
