import { useState } from "react";
import { SlidersHorizontal, X, ChevronDown, ChevronUp, Search } from "lucide-react";

const departureSlots = [
  { label: "Early Morning (12 AM - 6 AM)", value: "early", count: 6 },
  { label: "Morning (6 AM - 12 PM)", value: "morning", count: 12 },
  { label: "Afternoon (12 PM - 6 PM)", value: "afternoon", count: 8 },
  { label: "Evening (6 PM - 12 AM)", value: "evening", count: 10 },
];

const operators = [
  { name: "HRTC", count: 8 },
  { name: "Zingbus Plus", count: 6 },
  { name: "RedBus", count: 5 },
  { name: "Chalo Bus", count: 4 },
  { name: "Himalayan Travels", count: 3 },
];

const amenities = ["AC", "WiFi", "Charging Point", "Blanket", "Water Bottle", "Entertainment"];

export default function FilterSidebar({ isOpen, onClose }) {
  const [priceRange, setPriceRange] = useState([500, 2500]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [selectedOperators, setSelectedOperators] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [operatorSearch, setOperatorSearch] = useState("");
  const [showAllOperators, setShowAllOperators] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    price: true,
    departure: true,
    operators: true,
    amenities: true,
  });

  const toggleSection = (key) =>
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleItem = (list, setList, item) =>
    setList((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );

  const filteredOperators = operators.filter((op) =>
    op.name.toLowerCase().includes(operatorSearch.toLowerCase())
  );

  const totalFilters =
    selectedSlots.length + selectedOperators.length + selectedAmenities.length + (priceRange[0] > 500 || priceRange[1] < 2500 ? 1 : 0);

  const resetAll = () => {
    setSelectedSlots([]);
    setSelectedOperators([]);
    setSelectedAmenities([]);
    setPriceRange([500, 2500]);
    setOperatorSearch("");
  };

  const FilterContent = () => (
    <div className="space-y-5">
      {/* Price Range */}
      <div>
        <button onClick={() => toggleSection("price")} className="flex items-center justify-between w-full mb-3">
          <h4 className="text-sm font-bold text-secondary">Price Range</h4>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">₹ {priceRange[0]} - ₹ {priceRange[1]}</span>
            {expandedSections.price ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
          </div>
        </button>
        {expandedSections.price && (
          <div>
            <div className="relative mb-2">
              <div className="h-1.5 bg-gray-200 rounded-full">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{ width: `${((priceRange[1] - 500) / 2000) * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={500}
                max={2500}
                step={100}
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>₹{priceRange[0]}</span>
              <span>₹{priceRange[1]}</span>
            </div>
          </div>
        )}
      </div>

      {/* Departure Time */}
      <div>
        <button onClick={() => toggleSection("departure")} className="flex items-center justify-between w-full mb-3">
          <h4 className="text-sm font-bold text-secondary">Departure Time</h4>
          {expandedSections.departure ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expandedSections.departure && (
          <div className="space-y-1">
            {departureSlots.map((slot) => (
              <label key={slot.value} className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-50">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedSlots.includes(slot.value)}
                    onChange={() => toggleItem(selectedSlots, setSelectedSlots, slot.value)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                  />
                  <span className="text-sm text-gray-700">{slot.label}</span>
                </div>
                <span className="text-xs text-gray-400">{slot.count}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Operators */}
      <div>
        <button onClick={() => toggleSection("operators")} className="flex items-center justify-between w-full mb-3">
          <h4 className="text-sm font-bold text-secondary">Operators</h4>
          {expandedSections.operators ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expandedSections.operators && (
          <div>
            <div className="relative mb-2">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={operatorSearch}
                onChange={(e) => setOperatorSearch(e.target.value)}
                placeholder="Search operator"
                className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary placeholder:text-gray-400"
              />
            </div>
            <div className="space-y-1">
              {filteredOperators.map((op) => (
                <label key={op.name} className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-50">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={selectedOperators.includes(op.name)}
                      onChange={() => toggleItem(selectedOperators, setSelectedOperators, op.name)}
                      className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                    />
                    <span className="text-sm text-gray-700">{op.name}</span>
                  </div>
                  <span className="text-xs text-gray-400">{op.count}</span>
                </label>
              ))}
            </div>
            <button
              onClick={() => setShowAllOperators(!showAllOperators)}
              className="text-xs text-primary font-semibold mt-2 hover:underline"
            >
              View All
            </button>
          </div>
        )}
      </div>

      {/* Amenities */}
      <div>
        <button onClick={() => toggleSection("amenities")} className="flex items-center justify-between w-full mb-3">
          <h4 className="text-sm font-bold text-secondary">Amenities</h4>
          {expandedSections.amenities ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </button>
        {expandedSections.amenities && (
          <div className="space-y-1">
            {amenities.map((am, idx) => (
              <label key={am} className="flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-50">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(am)}
                    onChange={() => toggleItem(selectedAmenities, setSelectedAmenities, am)}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                  />
                  <span className="text-sm text-gray-700">{am}</span>
                </div>
                <span className="text-xs text-gray-400">{30 - idx * 4}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="bg-white rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-gray-100 p-5 sticky top-20">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-secondary text-base">Filters</h3>
            <button onClick={resetAll} className="text-xs text-primary font-semibold hover:underline">
              Clear All
            </button>
          </div>
          <FilterContent />
        </div>
      </aside>

      {/* Mobile Filter Drawer */}
      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 lg:hidden" onClick={onClose} />
          <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto animate-slideUp">
            <div className="sticky top-0 bg-white z-10 px-5 py-4 border-b border-gray-100 flex items-center justify-between rounded-t-3xl">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={16} className="text-primary" />
                <h3 className="font-bold text-secondary">Filters</h3>
                {totalFilters > 0 && (
                  <span className="w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalFilters}
                  </span>
                )}
              </div>
              <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              <FilterContent />
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex gap-3">
              <button onClick={resetAll} className="flex-1 py-3 border-2 border-gray-200 text-gray-600 font-semibold text-sm rounded-xl">
                Reset
              </button>
              <button onClick={onClose} className="flex-1 py-3 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-sm rounded-xl">
                Apply Filters
              </button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
