import { useState, useRef, useEffect } from "react";
import { MapPin } from "lucide-react";

export default function LocationInput({ 
  label, 
  value, 
  searchStr, 
  onSearchChange, 
  onSelect, 
  cities, 
  placeholder, 
  isDestination 
}) {
  const [showList, setShowList] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (inputRef.current && !inputRef.current.contains(e.target)) {
        setShowList(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCities = cities.filter(c => 
    c.name.toLowerCase().includes(searchStr.toLowerCase()) || 
    c.code.toLowerCase().includes(searchStr.toLowerCase())
  );

  return (
    <div 
      ref={inputRef} 
      className={`flex-1 flex flex-col px-4 py-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group relative min-w-0 ${isDestination ? 'md:pl-8 border-t md:border-t-0 md:border-l border-dashed border-gray-200' : ''}`} 
      onClick={() => setShowList(true)}
    >
      <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5 cursor-pointer">
        <MapPin size={12} className="text-gray-400 group-hover:text-primary transition-colors" /> {label}
      </label>
      <input
        type="text"
        value={searchStr}
        onChange={(e) => {
          onSearchChange(e.target.value);
          setShowList(true);
        }}
        className="text-xl md:text-3xl font-extrabold text-gray-900 truncate bg-transparent border-none outline-none focus:ring-0 p-0 w-full min-w-0"
        placeholder={placeholder}
      />
      
      {showList && (
        <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden max-h-64 overflow-y-auto">
          <div className="px-3 pb-2 mb-2 border-b border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Popular Cities</p>
          </div>
          {filteredCities.map((city) => (
            <div
              key={city.name}
              onClick={(e) => { 
                e.stopPropagation(); 
                onSelect(city); 
                setShowList(false); 
              }}
              className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
            >
              <div>
                <p className="text-sm font-bold text-gray-900">{city.name}</p>
                <p className="text-[10px] text-gray-500">{city.desc}</p>
              </div>
              <span className="text-xs font-bold text-gray-300">{city.code}</span>
            </div>
          ))}
          {filteredCities.length === 0 && (
            <div className="px-4 py-2 text-sm text-gray-500 text-center">No cities found</div>
          )}
        </div>
      )}
    </div>
  );
}
