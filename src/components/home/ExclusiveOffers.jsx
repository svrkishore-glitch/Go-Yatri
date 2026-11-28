import { useState, useEffect } from "react";
import { ChevronRight, Search, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import OfferCard from "../common/OfferCard";
import { getOffers } from "../../services/tripService";

export default function ExclusiveOffers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOffers() {
      try {
        const data = await getOffers();
        // Limit to 6 for the home page carousel
        setOffers(data.slice(0, 6));
      } catch (error) {
        console.error("Error loading home offers:", error);
      } finally {
        setLoading(false);
      }
    }
    loadOffers();
  }, []);

  return (
    <section className="py-12 md:py-16 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              Exclusive Offers for You
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Grab the best deals before they expire
            </p>
          </div>
          <button 
            onClick={() => navigate("/offers")}
            className="flex items-center gap-1 text-sm font-bold text-primary hover:text-primary-dark transition-colors"
          >
            View All
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Horizontal Scroll */}
        <div className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-4">
          {loading ? (
            <div className="flex items-center justify-center w-full py-12">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          ) : offers.length > 0 ? (
            offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))
          ) : (
            <div className="w-full flex flex-col items-center justify-center py-12 text-center bg-white rounded-3xl border border-dashed border-gray-200">
               <Search className="text-gray-300 mb-2" size={32} />
               <p className="text-gray-500 font-medium">New offers coming soon!</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
