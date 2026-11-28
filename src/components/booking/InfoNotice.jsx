import { Info } from "lucide-react";

export default function InfoNotice() {
  return (
    <div className="bg-blue-50/80 border border-blue-200 rounded-2xl p-4 flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
        <Info size={16} className="text-blue-600" />
      </div>
      <div className="space-y-1.5">
        <p className="text-xs text-blue-800 leading-relaxed font-medium">
          Arrive at least 30 minutes before departure.
        </p>
        <p className="text-xs text-blue-700 leading-relaxed">
          Carry a valid ID proof for all passengers.
        </p>
      </div>
    </div>
  );
}
