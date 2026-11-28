import { User, UserRound, Users } from "lucide-react";

const genders = [
  { value: "male", label: "Male", icon: User },
  { value: "female", label: "Female", icon: UserRound },
  { value: "other", label: "Other", icon: Users },
];

export default function GenderSelect({ value, onChange, error }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">Gender</label>
      <div className="grid grid-cols-3 gap-3">
        {genders.map(({ value: v, label, icon: Icon }) => {
          const isSelected = value === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              className={`flex flex-col items-center gap-1.5 py-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100"
              }`}
            >
              <Icon
                size={20}
                className={isSelected ? "text-primary" : "text-gray-400"}
              />
              <span
                className={`text-xs font-semibold ${
                  isSelected ? "text-primary" : "text-gray-500"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-red-500 pl-1">{error}</p>}
    </div>
  );
}
