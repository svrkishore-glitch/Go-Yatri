import { CalendarDays } from "lucide-react";

export default function DateInput({ date, setDate, minDate }) {
  const dateObj = new Date(date);
  const day = dateObj.getDate();
  const month = dateObj.toLocaleString("en-US", { month: "short" });
  const year = dateObj.getFullYear();
  const weekday = dateObj.toLocaleString("en-US", { weekday: "long" });

  return (
    <div className="flex flex-col px-4 py-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group border-t md:border-t-0 md:border-l border-dashed border-gray-200 relative">
      <label htmlFor="datePicker" className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5 cursor-pointer">
        <CalendarDays size={12} className="text-gray-400 group-hover:text-primary transition-colors" /> Journey Date
      </label>
      <div className="flex items-baseline gap-1 pointer-events-none">
        <span className="text-xl md:text-3xl font-extrabold text-gray-900">{day}</span>
        <span className="text-base md:text-xl font-bold text-gray-900">{month}</span>
        <span className="text-sm font-medium text-gray-500 ml-1">{year}</span>
      </div>
      <p className="text-xs text-gray-400 mt-1 font-medium pointer-events-none">{weekday}</p>
      
      <input
        id="datePicker"
        type="date"
        min={minDate}
        value={date}
        onClick={(e) => {
          if (e.target.showPicker) {
            e.target.showPicker();
          }
        }}
        onChange={(e) => setDate(e.target.value)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        style={{ color: 'transparent', background: 'transparent' }}
      />
    </div>
  );
}
