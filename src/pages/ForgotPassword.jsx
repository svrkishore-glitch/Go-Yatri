import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, KeyRound, CheckCircle2 } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import AuthInput from "../components/auth/AuthInput";
import { sendPasswordReset } from "../services/authService";
import toast from "react-hot-toast";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await sendPasswordReset(email);
      setIsSent(true);
      toast.success("Reset link sent!");
    } catch (err) {
      console.error("Reset error:", err);
      setError("No account found with this email or failed to send link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <AuthCard>
        {!isSent ? (
          <>
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <KeyRound size={30} className="text-primary" />
              </div>
            </div>

            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Forgot Password?</h2>
              <p className="text-gray-500 mt-2 font-medium">No worries! Enter your email and we'll send you a reset link.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <AuthInput
                id="reset-email"
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                error={error}
                icon={Mail}
              />

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={20} className="animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-emerald-500" size={40} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">Check your email</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              We've sent a password reset link to <br />
              <span className="font-bold text-gray-900">{email}</span>. <br />
              Please check your inbox.
            </p>
            <button 
              onClick={() => setIsSent(false)}
              className="w-full py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl font-bold hover:bg-gray-50 transition-all"
            >
              Try another email
            </button>
          </div>
        )}

        {/* Back to Login */}
        <div className="text-center mt-8 pt-6 border-t border-gray-50">
          <Link
            to="/login"
            className="text-sm font-bold text-gray-500 hover:text-primary transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </div>
      </AuthCard>
    </div>
  );
}
