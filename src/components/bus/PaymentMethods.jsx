import { CreditCard, Building2, Wallet, ChevronRight, Percent } from "lucide-react";

const methods = [
  {
    id: "upi",
    name: "UPI",
    desc: "Pay using any UPI app",
    icon: (
      <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
        <span className="text-[10px] font-black text-blue-700">UPI</span>
      </div>
    ),
    brands: ["G Pay", "Paytm", "PhonePe"],
    brandCount: 8,
  },
  {
    id: "cards",
    name: "Credit / Debit Card",
    desc: "Visa, Mastercard, Rupay & more",
    icon: (
      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
        <CreditCard size={16} className="text-gray-600" />
      </div>
    ),
    brands: ["VISA", "MC", "RuPay"],
  },
  {
    id: "netbanking",
    name: "Net Banking",
    desc: "All major banks supported",
    icon: (
      <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center">
        <Building2 size={16} className="text-purple-600" />
      </div>
    ),
    hasArrow: true,
  },
  {
    id: "wallets",
    name: "Wallets",
    desc: "Pay using mobile wallets",
    icon: (
      <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center">
        <Wallet size={16} className="text-pink-600" />
      </div>
    ),
    brands: ["Paytm", "Amazon"],
    brandCount: 5,
  },
  {
    id: "emi",
    name: "EMI",
    desc: "Easy EMI options available",
    icon: (
      <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
        <Percent size={16} className="text-green-600" />
      </div>
    ),
    hasArrow: true,
  },
];

export default function PaymentMethods({ selected, onSelect }) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-4 md:p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-secondary text-sm">Choose Payment Method</h3>
        <p className="text-[11px] text-gray-400 hidden md:block">All payments are secure and encrypted</p>
      </div>
      <p className="text-xs text-gray-500 mb-3 md:hidden">All payments are secure and encrypted</p>

      <div className="space-y-2">
        {methods.map((m) => (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all duration-150 text-left ${
              selected === m.id
                ? "border-primary bg-primary/5"
                : "border-gray-100 hover:border-gray-200"
            }`}
          >
            {/* Radio */}
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                selected === m.id ? "border-primary" : "border-gray-300"
              }`}
            >
              {selected === m.id && (
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
              )}
            </div>

            {/* Icon */}
            {m.icon}

            {/* Text */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-secondary">{m.name}</p>
              <p className="text-xs text-gray-500">{m.desc}</p>
            </div>

            {/* Brand logos / arrow */}
            <div className="flex items-center gap-1.5 shrink-0">
              {m.brands && m.brands.map((b, i) => (
                <span key={i} className="text-[9px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                  {b}
                </span>
              ))}
              {m.brandCount && (
                <span className="text-[10px] text-gray-400 font-medium">+{m.brandCount}</span>
              )}
              {m.hasArrow && <ChevronRight size={16} className="text-gray-400" />}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
