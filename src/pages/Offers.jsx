import { useState, useEffect, useMemo } from "react";
import { 
  ShieldCheck, Search, Bus, TrainFront, Plane, LayoutGrid
} from "lucide-react";

import { getOffers } from "../services/tripService";
import SkeletonCard from "../components/common/SkeletonCard";
import EmptyState from "../components/common/EmptyState";
import OfferCard from "../components/common/OfferCard";

const CATEGORIES = [
  { id: "All", label: "All Offers", icon: LayoutGrid },
  { id: "Bus", label: "Bus", icon: Bus },
  { id: "Train", label: "Train", icon: TrainFront },
  { id: "Flight", label: "Flight", icon: Plane }
];

export default function Offers() {
  const [activeTab, setActiveTab] = useState("All");
  const [offersData, setOffersData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOffers() {
      try {
        setLoading(true);
        const fetchedOffers = await getOffers();
        setOffersData(fetchedOffers || []);
      } catch (error) {
        console.error("Error fetching offers:", error);
        setOffersData([]);
      } finally {
        setLoading(false);
      }
    }
    loadOffers();
  }, []);

  const filteredOffers = useMemo(() => {
    if (activeTab === "All") return offersData;
    return offersData.filter(offer => 
      (offer.category || offer.type || "").toLowerCase() === activeTab.toLowerCase()
    );
  }, [offersData, activeTab]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* 1. CLEAN HEADER */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Offers & Discounts</h1>
              <p className="text-sm text-gray-500 mt-1">Handpicked deals for your next journey</p>
            </div>
            
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-bold w-fit">
              <ShieldCheck size={16} />
              100% Verified Coupons
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex gap-6 md:gap-8 overflow-x-auto scrollbar-hide border-b border-transparent">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`relative py-4 text-sm font-bold transition-all ${
                  activeTab === cat.id ? "text-primary" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  <cat.icon size={16} />
                  {cat.label}
                </div>
                {activeTab === cat.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. OFFERS GRID */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)
          ) : filteredOffers.length === 0 ? (
            <div className="col-span-full py-20">
              <EmptyState
                icon={Search}
                title={`No active ${activeTab} offers`}
                message="Check back soon for new discounts!"
              />
            </div>
          ) : (
            filteredOffers.map((offer) => (
              <OfferCard 
                key={offer.id} 
                offer={offer} 
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
