import { Ticket } from "lucide-react";
import TicketQRCode from "../tickets/TicketQRCode";

export default function TicketCard({ value = "GoYatri-Ticket" }) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(0,0,0,0.06)] border border-gray-100 overflow-hidden">
      {/* Dashed ticket-style top border */}
      <div className="border-b-2 border-dashed border-gray-200 relative">
        {/* Notch circles */}
        <div className="absolute -bottom-[10px] -left-[10px] w-5 h-5 bg-surface rounded-full" />
        <div className="absolute -bottom-[10px] -right-[10px] w-5 h-5 bg-surface rounded-full" />

        <div className="px-4 md:px-5 pt-4 md:pt-5 pb-5 flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-4">
            <Ticket size={16} className="text-primary" />
            <h3 className="font-bold text-secondary text-sm">Your E-Ticket</h3>
          </div>

          {/* QR Code */}
          <div className="w-36 h-36 bg-gray-50 rounded-xl border-2 border-gray-200 flex items-center justify-center mb-3 p-3">
             <TicketQRCode value={value} size={120} />
          </div>

          <p className="text-xs text-gray-500 font-medium text-center">
            Show this QR code to the boarding staff
          </p>
        </div>
      </div>
    </div>
  );
}
