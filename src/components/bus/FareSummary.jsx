import { Tag, Shield } from "lucide-react";

export default function FareSummary({ 
  selectedSeats = [], 
  discount = 0, 
  couponCode = "", 
  convenienceFee = 40,
  gst = 0
}) {
  const baseFare = selectedSeats.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const total = baseFare + convenienceFee + gst - discount;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
        <h3 className="font-bold text-secondary text-sm mb-3">Fare Summary</h3>
        <div className="space-y-2.5">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Ticket Price ({selectedSeats.length} Seat{selectedSeats.length !== 1 ? "s" : ""})</span>
            <span className="font-medium text-gray-800">₹{baseFare.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Convenience Fee</span>
            <span className="font-medium text-gray-800">₹{convenienceFee}</span>
          </div>
          {gst > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">GST</span>
              <span className="font-medium text-gray-800">₹{gst}</span>
            </div>
          )}
          {discount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-green-600 flex items-center gap-1">
                <Tag size={12} />
                Coupon Discount{couponCode ? ` (${couponCode})` : ""}
              </span>
              <span className="font-medium text-green-600">- ₹{discount}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-2.5 flex justify-between items-center">
            <span className="font-bold text-secondary">Total Amount</span>
            <span className="font-extrabold text-xl text-primary">₹{(total > 0 ? total : 0).toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      {/* Security message */}
      <div className="flex items-start gap-2.5 p-3.5 bg-green-50 border border-green-200 rounded-xl">
        <Shield size={16} className="text-green-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs text-green-800 font-semibold">Your Payment is Secure</p>
          <p className="text-[11px] text-green-600 mt-0.5">We use industry-standard encryption to keep your data safe and secure.</p>
        </div>
      </div>
    </div>
  );
}
