import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  Mail, 
  Lock, 
  Loader2, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import AuthInput from "../components/auth/AuthInput";
import { 
  loginWithEmail, 
  loginWithGoogle,
  sendEmailLoginLink
} from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { getRoleRedirectPath } from "../utils/roleRedirect";
import toast from "react-hot-toast";

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const user = await loginWithEmail(email, password);
      const userRole = user.role || "user";
      setUser({ ...user, role: userRole });
      toast.success("Welcome back!");
      navigate(getRoleRedirectPath(userRole));
    } catch (err) {
      console.error("Login error:", err);
      toast.error("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      const userRole = user.role || "user";
      setUser({ ...user, role: userRole });
      toast.success("Signed in with Google!");
      navigate(getRoleRedirectPath(userRole));
    } catch (err) {
      console.error("Google login error:", err);
      toast.error("Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendLoginLink = async () => {
    if (!email.includes("@")) {
      setErrors({ email: "Enter a valid email address" });
      return;
    }
    setLoading(true);
    try {
      await sendEmailLoginLink(email);
      setLinkSent(true);
      toast.success("Login link sent!");
    } catch (err) {
      toast.error("Failed to send link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Side - Visual Decoration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent"></div>
        <div className="relative z-10 text-center px-12">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 backdrop-blur-xl border border-white/10">
            <ShieldCheck size={40} className="text-primary" />
          </div>
          <h1 className="text-4xl font-black text-white mb-4">Travel with Confidence</h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">Your journey begins with a single click. Experience the most seamless booking platform.</p>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Logo/Brand */}
          <div className="mb-10 text-center lg:text-left">
            <Link to="/" className="text-2xl font-black text-gray-900 tracking-tighter flex items-center gap-2">
              <span className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white text-base">G</span>
              GoYatri
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-500 font-medium">Log in to manage your bookings and trips.</p>
          </div>

          {!linkSent ? (
            <div className="space-y-6">
              {/* Social Login */}
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full py-4 bg-white border-2 border-gray-100 rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 hover:border-gray-200 transition-all font-bold text-gray-700 disabled:opacity-50"
              >
                <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                Continue with Google
              </button>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink mx-4 text-gray-400 text-xs font-bold uppercase tracking-widest">or</span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>

              {/* Email Form */}
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <AuthInput
                  id="login-email"
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  icon={Mail}
                />
                
                <div className="space-y-1">
                  <AuthInput
                    id="login-password"
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.password}
                    icon={Lock}
                    showPasswordToggle
                    passwordVisible={showPassword}
                    onTogglePassword={() => setShowPassword(!showPassword)}
                  />
                  <div className="flex justify-end">
                    <Link to="/forgot-password" size="sm" className="text-xs font-bold text-primary hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gray-900 hover:bg-black text-white text-base font-bold rounded-2xl shadow-xl shadow-gray-900/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : "Sign In"}
                </button>
              </form>

              <button
                onClick={handleSendLoginLink}
                disabled={loading}
                className="w-full py-4 bg-primary/5 text-primary border-2 border-transparent hover:border-primary/20 rounded-2xl flex items-center justify-center gap-2 transition-all font-bold disabled:opacity-50"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <><Mail size={18} /> Send Passwordless Login Link</>}
              </button>

              <p className="text-center text-sm font-semibold text-gray-500 mt-8">
                Don't have an account?{" "}
                <Link to="/signup" className="text-primary hover:underline transition-colors font-bold">
                  Sign Up
                </Link>
              </p>
            </div>
          ) : (
            <div className="text-center py-10 px-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 animate-in fade-in zoom-in">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="text-emerald-500" size={40} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">Check your email</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-8">
                We've sent a secure login link to <br /><span className="font-bold text-gray-900">{email}</span>
              </p>
              <button 
                onClick={() => setLinkSent(false)}
                className="w-full py-4 bg-white text-gray-900 border-2 border-gray-100 rounded-2xl font-bold hover:bg-gray-50 transition-all"
              >
                Use another account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
