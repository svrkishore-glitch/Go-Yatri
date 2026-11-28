export default function Seat({ seat, onSelect }) {
  if (!seat) {
    return <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg" />;
  }

  const isBooked = seat.status === "booked";
  const isLocked = seat.status === "locked";
  const isSelected = seat.status === "selected";
  const isLadies = seat.isLadies && !isBooked && !isLocked && !isSelected;

  const baseClasses =
    "w-12 h-12 md:w-14 md:h-14 rounded-lg text-sm font-bold flex items-center justify-center transition-all duration-150 border-2";

  const statusClasses = isBooked || isLocked
    ? "bg-gray-200 border-gray-200 text-gray-400 cursor-not-allowed"
    : isSelected
    ? "bg-primary border-primary text-white shadow-md shadow-primary/25"
    : isLadies
    ? "bg-pink-50 border-pink-300 text-pink-600 cursor-pointer hover:border-pink-400"
    : "bg-white border-gray-200 text-gray-600 cursor-pointer hover:border-primary hover:text-primary";

  return (
    <button
      onClick={() => !isBooked && !isLocked && onSelect(seat)}
      disabled={isBooked || isLocked}
      className={`${baseClasses} ${statusClasses}`}
      title={
        isBooked || isLocked
          ? isLocked ? "Temporarily locked" : "Booked"
          : isSelected
          ? `Seat ${seat.label} (Selected)`
          : `Select Seat ${seat.label} - ₹${seat.price}`
      }
    >
      {seat.label}
    </button>
  );
}
