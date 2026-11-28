import { Check } from "lucide-react";

/**
 * Step progress indicator for multi-step signup flow.
 * steps = [{ label: "Mobile" }, { label: "OTP" }, { label: "Details" }]
 * currentStep = 0-indexed
 */
export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-7">
      {steps.map((step, i) => {
        const isCompleted = i < currentStep;
        const isActive = i === currentStep;

        return (
          <div key={step.label} className="flex items-center">
            {/* Step Circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isCompleted
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-gradient-to-r from-primary to-primary-dark text-white shadow-md shadow-primary/25"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <Check size={14} strokeWidth={3} />
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-[10px] font-semibold mt-1 ${
                  isCompleted
                    ? "text-emerald-600"
                    : isActive
                    ? "text-primary"
                    : "text-gray-400"
                }`}
              >
                {step.label}
              </span>
            </div>

            {/* Connector Line */}
            {i < steps.length - 1 && (
              <div
                className={`w-10 sm:w-14 h-0.5 mx-1 rounded-full transition-all duration-300 ${
                  i < currentStep ? "bg-emerald-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
