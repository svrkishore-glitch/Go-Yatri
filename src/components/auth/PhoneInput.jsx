import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

const countryCodes = [
  { code: "+91", country: "IN", flag: "🇮🇳" },
  { code: "+1", country: "US", flag: "🇺🇸" },
  { code: "+44", country: "UK", flag: "🇬🇧" },
  { code: "+971", country: "AE", flag: "🇦🇪" },
  { code: "+65", country: "SG", flag: "🇸🇬" },
  { code: "+61", country: "AU", flag: "🇦🇺" },
  { code: "+81", country: "JP", flag: "🇯🇵" },
];

export default function PhoneInput({
  id,
  label,
  value,
  onChange,
  countryCode,
  onCountryChange,
  error,
  helperText,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = countryCodes.find((c) => c.code === countryCode) || countryCodes[0];

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative flex">
        {/* Country Code Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`flex items-center gap-1.5 h-full px-3 bg-gray-50 border border-r-0 rounded-l-xl text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors ${
              error ? "border-red-300" : "border-gray-200"
            }`}
          >
            <span className="text-base">{selected.flag}</span>
            <span>{selected.code}</span>
            <ChevronDown size={14} className="text-gray-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1 max-h-52 overflow-y-auto">
              {countryCodes.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onCountryChange(c.code);
                    setDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                    c.code === countryCode
                      ? "text-primary font-semibold bg-primary/5"
                      : "text-gray-700"
                  }`}
                >
                  <span className="text-base">{c.flag}</span>
                  <span>{c.country}</span>
                  <span className="text-gray-400 ml-auto">{c.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Phone Input */}
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          placeholder="Enter mobile number"
          value={value}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
            onChange(val);
          }}
          className={`flex-1 pl-4 pr-4 py-3.5 text-sm bg-gray-50 border rounded-r-xl focus:outline-none focus:ring-2 focus:bg-white transition-all duration-200 ${
            error
              ? "border-red-300 focus:ring-red-200 focus:border-red-400"
              : "border-gray-200 focus:ring-primary/20 focus:border-primary"
          }`}
        />
      </div>
      {error && <p className="text-xs text-red-500 pl-1">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-gray-400 pl-1">{helperText}</p>
      )}
    </div>
  );
}
