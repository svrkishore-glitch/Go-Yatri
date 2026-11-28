import { useState } from "react";
import { Tag, CheckCircle2, Loader2, X, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";

export default function PromoCodeApply({ 
  onApply, 
  onRemove, 
  totalAmount, 
  category = "All",
  userId
}) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [appliedCode, setAppliedCode] = useState(null);
  const [discountInfo, setDiscountInfo] = useState(null);

  const handleApply = async (e) => {
    e?.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    try {
      // 1. Fetch the offer from Firestore
      const q = query(
        collection(db, "offers"), 
        where("code", "==", code.trim().toUpperCase()),
        where("isActive", "==", true)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast.error("Invalid or expired promo code.");
        setLoading(false);
        return;
      }

      const offerData = querySnapshot.docs[0].data();
      const offerId = querySnapshot.docs[0].id;

      // 2. Validate Usage (One-time per user)
      if (userId) {
        const usageQuery = query(
          collection(db, "bookings"),
          where("userId", "==", userId),
          where("appliedCoupon.code", "==", offerData.code)
        );
        const usageSnap = await getDocs(usageQuery);
        if (!usageSnap.empty) {
          toast.error("You have already used this promo code.");
          setLoading(false);
          return;
        }
      }

      // 3. Validate Category
      if (offerData.category !== "All" && offerData.category.toLowerCase() !== category.toLowerCase()) {
        toast.error(`This offer is only valid for ${offerData.category} bookings.`);
        setLoading(false);
        return;
      }

      // 4. Validate Minimum Amount
      if (offerData.minAmount && totalAmount < offerData.minAmount) {
        toast.error(`Minimum booking amount for this offer is ₹${offerData.minAmount}`);
        setLoading(false);
        return;
      }

      // 5. Calculate Discount
      let finalDiscount = 0;
      if (offerData.type === "percentage") {
        finalDiscount = (totalAmount * offerData.discount) / 100;
        if (offerData.maxDiscount && finalDiscount > offerData.maxDiscount) {
          finalDiscount = offerData.maxDiscount;
        }
      } else {
        finalDiscount = offerData.discount;
      }

      // Ensure discount doesn't exceed total
      if (finalDiscount > totalAmount) finalDiscount = totalAmount;

      const info = {
        id: offerId,
        code: offerData.code,
        discount: finalDiscount,
        title: offerData.title
      };

      setAppliedCode(offerData.code);
      setDiscountInfo(info);
      onApply(info);
      toast.success(`Coupon "${offerData.code}" applied! You saved ₹${finalDiscount.toFixed(0)}`);
      
    } catch (error) {
      console.error("Promo error:", error);
      toast.error("Something went wrong while applying the code.");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setAppliedCode(null);
    setDiscountInfo(null);
    setCode("");
    onRemove();
    toast.success("Promo code removed.");
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300">
      <div className="p-4 md:p-5">
        <div className="flex items-center gap-2 mb-3">
          <Tag size={18} className="text-primary" />
          <h4 className="font-bold text-secondary text-sm md:text-base">Offers & Promo Codes</h4>
        </div>

        {!appliedCode ? (
          <form onSubmit={handleApply} className="relative flex items-center gap-2">
            <input
              type="text"
              placeholder="Enter promo code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="flex-1 h-12 px-4 text-sm font-bold tracking-widest bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:bg-white focus:outline-none transition-all uppercase placeholder:normal-case placeholder:font-normal placeholder:tracking-normal"
            />
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="h-12 px-6 bg-gray-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-black disabled:opacity-50 transition-all flex items-center justify-center min-w-[100px]"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : "Apply"}
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between p-3.5 bg-primary/5 border border-primary/20 rounded-xl animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Coupon Applied</p>
                <div className="flex items-center gap-1.5">
                   <span className="text-sm font-black text-gray-900">{appliedCode}</span>
                   <Sparkles size={12} className="text-orange-400" />
                </div>
              </div>
            </div>
            <button 
              onClick={handleRemove}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Quick Suggestion (Mock or dynamic) */}
        {!appliedCode && (
          <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <p className="text-[10px] font-bold text-gray-400 whitespace-nowrap">Suggested:</p>
            {["FIRSTRIDE", "SAVE20", "GOYATRI"].map(suggested => (
              <button 
                key={suggested}
                onClick={() => { setCode(suggested); }}
                className="px-3 py-1 bg-gray-50 border border-gray-100 rounded-full text-[10px] font-bold text-gray-600 hover:border-primary hover:text-primary transition-all"
              >
                {suggested}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
