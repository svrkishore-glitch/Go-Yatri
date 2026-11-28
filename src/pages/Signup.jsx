import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  ArrowRight, 
  Loader2, 
  Mail, 
  CheckCircle2,
  ShieldCheck,
  UserPlus
} from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import AuthInput from "../components/auth/AuthInput";
import { sendEmailLoginLink, loginWithGoogle } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { getRoleRedirectPath } from "../utils/roleRedirect";
import toast from "react-hot-toast";

export default function Signup() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    setLoading(true);
    try {
      await sendEmailLoginLink(email);
      setLinkSent(true);
      toast.success("Verification link sent!");
    } catch (err) {
      console.error("Signup error:", err);
      toast.error("Failed to send verification email.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      const userRole = user.role || "user";
      setUser({ ...user, role: userRole });
      toast.success("Account created with Google!");
      navigate(getRoleRedirectPath(userRole));
    } catch (err) {
      console.error("Google signup error:", err);
      toast.error("Google sign-up failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <AuthCard>
        {!linkSent ? (
          <>
            {/* Header */}
            <div className="text-center mb-10">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <UserPlus size={30} className="text-primary" />
              </div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Create Account</h2>
              <p className="text-gray-500 mt-2 font-medium">Join GoYatri and start exploring the world.</p>
            </div>

            <div className="space-y-6">
              {/* Google Signup */}
              <button
                onClick={handleGoogleSignup}
                disabled={loading}
                className="w-full py-4 bg-white border-2 border-gray-100 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 hover:border-gray-200 transition-all font-bold text-gray-700 disabled:opacity-50"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                Sign up with Google
              </button>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-xs font-bold uppercase tracking-widest">or</span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>

              {/* Email Form */}
              <form onSubmit={handleEmailSignup} className="space-y-6">
                <AuthInput
                  id="signup-email"
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({});
                  }}
                  error={errors.email}
                  icon={Mail}
                />

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <>
                      <span>Continue with Email</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              <p className="text-center text-sm font-semibold text-gray-500 mt-8">
                Already have an account?{" "}
                <Link to="/login" className="text-primary hover:underline font-bold">
                  Login
                </Link>
              </p>

              {/* Security Note */}
              <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-50 mt-8">
                <ShieldCheck size={14} className="text-emerald-500" />
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Secure & Encrypted</span>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-emerald-500" size={40} />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3">Verify your email</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-8">
              We've sent a registration link to <br />
              <span className="font-bold text-gray-900">{email}</span>. <br />
              Please check your inbox to continue.
            </p>
            <button 
              onClick={() => setLinkSent(false)}
              className="w-full py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl font-bold hover:bg-gray-50 transition-all"
            >
              Use another email
            </button>
          </div>
        )}
      </AuthCard>
    </div>
  );
}
