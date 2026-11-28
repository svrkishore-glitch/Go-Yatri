import { Check, X } from "lucide-react";

const rules = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One uppercase letter", test: (p) => /[A-Z]/.test(p) },
  { label: "One number", test: (p) => /\d/.test(p) },
  { label: "One special character", test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

function getStrength(password) {
  if (!password) return { level: 0, label: "", color: "" };
  const passed = rules.filter((r) => r.test(password)).length;
  if (passed <= 1) return { level: 1, label: "Weak", color: "bg-red-400" };
  if (passed === 2) return { level: 2, label: "Fair", color: "bg-orange-400" };
  if (passed === 3) return { level: 3, label: "Good", color: "bg-yellow-400" };
  return { level: 4, label: "Strong", color: "bg-emerald-500" };
}

export default function PasswordStrength({ password }) {
  const strength = getStrength(password);

  if (!password) return null;

  return (
    <div className="space-y-3 mt-3">
      {/* Strength Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-500">
            Password Strength
          </span>
          <span
            className={`text-xs font-bold ${
              strength.level <= 1
                ? "text-red-500"
                : strength.level === 2
                ? "text-orange-500"
                : strength.level === 3
                ? "text-yellow-600"
                : "text-emerald-600"
            }`}
          >
            {strength.label}
          </span>
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                i <= strength.level ? strength.color : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Rules Checklist */}
      <div className="space-y-1.5">
        {rules.map((rule) => {
          const passed = rule.test(password);
          return (
            <div key={rule.label} className="flex items-center gap-2">
              <div
                className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-200 ${
                  passed
                    ? "bg-emerald-500"
                    : "bg-gray-200"
                }`}
              >
                {passed ? (
                  <Check size={10} className="text-white" strokeWidth={3} />
                ) : (
                  <X size={10} className="text-gray-400" strokeWidth={3} />
                )}
              </div>
              <span
                className={`text-xs transition-colors duration-200 ${
                  passed ? "text-emerald-600 font-medium" : "text-gray-400"
                }`}
              >
                {rule.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { rules, getStrength };
