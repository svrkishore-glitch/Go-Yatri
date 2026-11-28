import { useState } from "react";
import { Copy, ChevronDown, ChevronUp, Percent, Ticket, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

export default function OfferCard({ offer }) {
  const [expanded, setExpanded] = useState(false);

  const { 
    title, code, description, desc, discount, type, validity, valid, 
    iconBg, iconColor, category, terms 
  } = offer;

  const displayTitle = title || discount || "Special Offer";
  const displayDesc = description || desc || "No description provided";
  const displayValid = validity || valid || "Limited time offer";
  
  const getIconStyles = () => {
    if (iconBg && iconColor) return { bg: iconBg, text: iconColor };
    const cat = category || type;
    switch(cat) {
      case 'Bus': return { bg: 'bg-orange-50', text: 'text-orange-600' };
      case 'Train': return { bg: 'bg-blue-50', text: 'text-blue-600' };
      case 'Flight': return { bg: 'bg-purple-50', text: 'text-purple-600' };
      default: return { bg: 'bg-primary/10', text: 'text-primary' };
    }
  };

  const styles = getIconStyles();

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    toast.success("Promo code copied!", {
      style: { borderRadius: '12px', background: '#111', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
    });
  };

  return (
    <div 
      className="group flex flex-col bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 hover:border-primary/20 transition-all duration-500 overflow-hidden h-full animate-in fade-in slide-in-from-bottom-4 duration-500"
    >
      {/* Top Content */}
      <div className="p-5 md:p-6 flex-1">
        <div className="flex items-start gap-4">
          {/* Icon Box */}
          <div className={`w-14 h-14 md:w-16 md:h-16 rounded-3xl ${styles.bg} flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform duration-500`}>
            {(category || type) === 'Bus' ? <Ticket size={28} className={styles.text} /> : <Percent size={28} className={styles.text} />}
          </div>

          {/* Text Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg ${styles.bg} ${styles.text}`}>
                {category || type || 'Special'}
              </span>
              <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                <Sparkles size={10} /> Verified
              </span>
            </div>
            <h4 className="text-base md:text-lg font-black text-gray-900 leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
              {displayTitle}
            </h4>
            <p className="text-xs md:text-sm text-gray-500 font-medium leading-relaxed line-clamp-2">
              {displayDesc}
            </p>
          </div>
        </div>
        
        {/* Validity Footer */}
        <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
           <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Valid Until: {displayValid}
           </span>
        </div>
      </div>

      {/* Dashed Divider with Circles */}
      <div className="relative flex items-center px-4">
        <div className="w-4 h-4 rounded-full bg-[#F8FAFC] absolute left-[-8px] border-r border-gray-100" />
        <div className="flex-1 border-t-2 border-dashed border-gray-100" />
        <div className="w-4 h-4 rounded-full bg-[#F8FAFC] absolute right-[-8px] border-l border-gray-100" />
      </div>

      {/* Interactive Bottom Section */}
      <div className="p-4 md:p-5 bg-gray-50/50 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          {/* Promo Code Block */}
          <div 
            onClick={handleCopy}
            className="flex-1 flex items-center justify-between gap-3 px-4 py-3 bg-white border border-gray-200 border-dashed rounded-2xl cursor-pointer hover:bg-gray-50 hover:border-primary/40 transition-all group/code"
          >
            <span className="text-sm font-black tracking-[0.2em] text-gray-800">{code}</span>
            <Copy size={14} className="text-gray-400 group-hover/code:text-primary transition-colors" />
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className={`p-3 rounded-2xl border transition-all ${
              expanded 
                ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" 
                : "bg-white text-gray-400 border-gray-200 hover:border-gray-900 hover:text-gray-900"
            }`}
            title="Terms & Conditions"
          >
            {expanded ? <ChevronUp size={18} /> : <InfoIcon size={18} />}
          </button>
        </div>
      </div>

      {/* Expanded Terms */}
      {expanded && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 text-[11px] md:text-xs text-gray-500 font-medium leading-relaxed animate-in slide-in-from-top-2 duration-300">
          <div className="space-y-2">
            {terms ? (
              <p className="whitespace-pre-line">{terms}</p>
            ) : (
              <>
                <p>• Offer valid on all {category || type || 'standard'} routes and selected operators.</p>
                <p>• Minimum booking value may vary based on route distance.</p>
                <p>• This coupon code cannot be clubbed with any other promotional offer.</p>
                <p>• GoYatri reserves the right to modify or cancel the offer without prior notice.</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Internal small icon component
function InfoIcon({ size }) {
  return (
    <svg 
      width={size} height={size} 
      viewBox="0 0 24 24" fill="none" stroke="currentColor" 
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  );
}
