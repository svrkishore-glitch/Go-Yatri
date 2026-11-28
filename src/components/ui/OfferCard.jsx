import { Tag } from "lucide-react";

export default function OfferCard({ discount, description, code, bgColor, textColor }) {
  return (
    <div
      className={`flex-shrink-0 w-72 md:w-80 rounded-2xl p-5 border border-transparent hover:border-primary/20 hover:shadow-lg transition-all duration-300 cursor-pointer ${bgColor}`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-xl bg-white/60 ${textColor}`}>
          <Tag size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-bold text-lg leading-tight ${textColor}`}>
            {discount}
          </h3>
          <p className="text-gray-600 text-xs mt-1 leading-relaxed">
            {description}
          </p>
          <div className="mt-3">
            <span className="inline-block px-3 py-1 text-[11px] font-bold uppercase tracking-wider bg-white rounded-full text-gray-700 border border-dashed border-gray-300">
              {code}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
