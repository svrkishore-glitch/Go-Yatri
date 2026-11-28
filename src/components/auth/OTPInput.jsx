import { useRef, useEffect } from "react";

/**
 * 6-digit OTP input with auto-focus, auto-next, and backspace handling.
 */
export default function OTPInput({ length = 6, value, onChange, error }) {
  const inputRefs = useRef([]);

  useEffect(() => {
    // Auto-focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  function handleChange(index, e) {
    const val = e.target.value;
    // Only allow single digit
    if (val && !/^\d$/.test(val)) return;

    const newOtp = [...value];
    newOtp[index] = val;
    onChange(newOtp);

    // Auto-move to next input
    if (val && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        // Move to previous input on backspace if current is empty
        const newOtp = [...value];
        newOtp[index - 1] = "";
        onChange(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else {
        const newOtp = [...value];
        newOtp[index] = "";
        onChange(newOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;

    const newOtp = [...value];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    onChange(newOtp);

    // Focus the next empty input or the last one
    const nextIndex = Math.min(pasted.length, length - 1);
    inputRefs.current[nextIndex]?.focus();
  }

  return (
    <div>
      <div className="flex gap-2.5 sm:gap-3 justify-center">
        {Array.from({ length }).map((_, i) => (
          <input
            key={i}
            ref={(el) => (inputRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={value[i] || ""}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={i === 0 ? handlePaste : undefined}
            className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-xl border-2 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 transition-all duration-200 ${
              error
                ? "border-red-300 focus:ring-red-200 focus:border-red-400"
                : value[i]
                ? "border-primary/40 focus:ring-primary/20 focus:border-primary"
                : "border-gray-200 focus:ring-primary/20 focus:border-primary"
            }`}
          />
        ))}
      </div>
      {error && (
        <p className="text-xs text-red-500 mt-2 text-center">{error}</p>
      )}
    </div>
  );
}
