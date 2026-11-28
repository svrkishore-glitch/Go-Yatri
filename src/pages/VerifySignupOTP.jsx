import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShieldCheck, Loader2, ArrowLeft, Lock } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import OTPInput from "../components/auth/OTPInput";
import StepIndicator from "../components/auth/StepIndicator";
import { verifyOTPCode, sendOTP, setupRecaptcha } from "../services/authService";
import toast from "react-hot-toast";

const OTP_LENGTH = 6;
const OTP_EXPIRY_SECONDS = 120;

const signupSteps = [
  { label: "Mobile" },
  { label: "OTP" },
  { label: "Details" },
];

export default function VerifySignupOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || "";
  const countryCode = location.state?.countryCode || "+91";
  const email = location.state?.email || "";

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(OTP_EXPIRY_SECONDS);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    setupRecaptcha("recaptcha-container");
  }, []);

  // Countdown timer
  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }

  function getMaskedPhone() {
    if (!phone) return "your number";
    return `${countryCode} ${phone.slice(0, 2)}****${phone.slice(-2)}`;
  }

  const handleVerify = useCallback(
    async (currentOtp) => {
      const code = currentOtp || otp;
      const otpString = code.join("");

      if (otpString.length < OTP_LENGTH) {
        setError("Please enter the complete 6-digit OTP");
        return;
      }

      setError("");
      setLoading(true);
      try {
        // Real Firebase verification
        await verifyOTPCode(otpString);

        navigate("/signup/details", {
          state: { phone, countryCode, email, otp: otpString },
        });
      } catch (err) {
        console.error("Signup Verification Error:", err);
        setError(err.message || "Invalid OTP. Please check and try again.");
      } finally {
        setLoading(false);
      }
    },
    [otp, phone, countryCode, email, navigate]
  );

  function handleOTPChange(newOtp) {
    setOtp(newOtp);
    if (error) setError("");

    if (newOtp.every((d) => d !== "")) {
      handleVerify(newOtp);
    }
  }
  async function handleResend() {
    setCanResend(false);
    setTimer(OTP_EXPIRY_SECONDS);
    setOtp(Array(OTP_LENGTH).fill(""));
    setError("");
    try {
      const fullPhone = `${countryCode}${phone}`;
      await sendOTP(fullPhone);
      toast.success("New OTP sent!");
    } catch (err) {
      setError("Failed to resend OTP. Please try again.");
    }
  }

  // Redirect if no phone
  if (!phone) {
    return (
      <AuthCard>
        <div className="text-center py-4">
          <p className="text-gray-500 text-sm mb-4">
            No phone number found. Please start the signup flow again.
          </p>
          <Link
            to="/signup"
            className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Go to Sign Up
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      {/* Step Indicator */}
      <StepIndicator steps={signupSteps} currentStep={1} />

      {/* Icon */}
      <div className="flex justify-center mb-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 flex items-center justify-center">
          <ShieldCheck size={30} className="text-blue-500" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-7">
        <h2 className="text-2xl font-extrabold text-secondary">
          Verify Your Number
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          We've sent a 6-digit code to{" "}
          <span className="font-semibold text-gray-700">
            {getMaskedPhone()}
          </span>
        </p>
        <button
          type="button"
          onClick={() => navigate("/signup")}
          className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors mt-1 inline-block"
        >
          Edit
        </button>
      </div>

      {/* OTP Inputs */}
      <div className="mb-6">
        <OTPInput
          length={OTP_LENGTH}
          value={otp}
          onChange={handleOTPChange}
          error={error}
        />
      </div>

      {/* Timer & Resend */}
      <div className="text-center mb-6">
        {!canResend ? (
          <p className="text-xs text-gray-400">
            OTP will expire in{" "}
            <span className="font-bold text-secondary">
              {formatTime(timer)}
            </span>
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Didn't receive the code? Resend OTP
          </button>
        )}
      </div>

      {/* Verify Button */}
      <button
        type="button"
        onClick={() => handleVerify()}
        disabled={loading || otp.some((d) => !d)}
        className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Verifying...</span>
          </>
        ) : (
          "Verify & Continue"
        )}
      </button>

      {/* Security Note */}
      <div className="flex items-center justify-center gap-1.5 mt-6">
        <Lock size={12} className="text-gray-400" />
        <span className="text-xs font-medium text-gray-400">
          Your data is encrypted and secure
        </span>
      </div>

      {/* Back to Login */}
      <div className="text-center mt-6">
        <Link
          to="/login"
          className="text-sm font-semibold text-gray-500 hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} />
          Back to Login
        </Link>
      </div>
      <div id="recaptcha-container"></div>
    </AuthCard>
  );
}
