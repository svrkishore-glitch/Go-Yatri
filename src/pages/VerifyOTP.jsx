import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShieldCheck, Loader2, Mail, ArrowLeft } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import { sendPasswordReset } from "../services/authService";
import toast from "react-hot-toast";

const OTP_EXPIRY_SECONDS = 120;

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  const [timer, setTimer] = useState(OTP_EXPIRY_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const [resending, setResending] = useState(false);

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

  function getMaskedEmail() {
    if (!email) return "your email";
    const [user, domain] = email.split("@");
    return `${user.slice(0, 2)}***@${domain}`;
  }

  async function handleResend() {
    if (!email) return;
    setResending(true);
    try {
      await sendPasswordReset(email);
      setCanResend(false);
      setTimer(OTP_EXPIRY_SECONDS);
      toast.success("Password reset link resent!");
    } catch (err) {
      toast.error("Failed to resend. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (!email) {
    return (
      <AuthCard>
        <div className="text-center py-4">
          <p className="text-gray-500 text-sm mb-4">
            No email found. Please start the password reset flow again.
          </p>
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Go to Forgot Password
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      {/* Icon */}
      <div className="flex justify-center mb-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 flex items-center justify-center">
          <Mail size={30} className="text-blue-500" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-7">
        <h2 className="text-2xl font-extrabold text-secondary">Check Your Email</h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          We've sent a password reset link to{" "}
          <span className="font-semibold text-gray-700">
            {getMaskedEmail()}
          </span>
        </p>
        <p className="text-gray-400 text-xs mt-2">
          Click the link in the email to reset your password.
        </p>
      </div>

      {/* Timer & Resend */}
      <div className="bg-blue-50 rounded-2xl p-5 mb-6 text-center">
        <ShieldCheck size={20} className="text-blue-500 mx-auto mb-2" />
        <p className="text-xs text-blue-700 font-medium leading-relaxed">
          The reset link is valid for <span className="font-bold">10 minutes</span>.
          Check your spam folder if you don't see it.
        </p>
      </div>

      {/* Resend */}
      <div className="text-center mb-6">
        {!canResend ? (
          <p className="text-xs text-gray-400">
            Resend available in{" "}
            <span className="font-bold text-secondary">{formatTime(timer)}</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors flex items-center justify-center gap-2 mx-auto"
          >
            {resending ? <Loader2 size={14} className="animate-spin" /> : null}
            Resend reset link
          </button>
        )}
      </div>

      {/* Back to Login */}
      <div className="text-center mt-4">
        <Link
          to="/login"
          className="text-sm font-semibold text-gray-400 hover:text-primary transition-colors flex items-center justify-center gap-1"
        >
          <ArrowLeft size={14} />
          Back to Login
        </Link>
      </div>
    </AuthCard>
  );
}
