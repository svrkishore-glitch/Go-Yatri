import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle2, XCircle, ArrowRight, Mail } from "lucide-react";
import toast from "react-hot-toast";

import { checkEmailSignInLink, completeEmailSignIn, getUserData } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import { getRoleRedirectPath } from "../utils/roleRedirect";
import AuthCard from "../components/auth/AuthCard";
import AuthInput from "../components/auth/AuthInput";

export default function FinishLogin() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [status, setStatus] = useState("verifying"); // verifying | needs-email | success | error
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const completeSignIn = useCallback(async (targetEmail) => {
    setLoading(true);
    try {
      console.log("Attempting to complete sign-in for:", targetEmail);
      const user = await completeEmailSignIn(targetEmail, window.location.href);
      console.log("Firebase Auth success:", user.uid);
      
      const userData = await getUserData(user.uid);
      const userRole = userData?.role || "user";
      
      setUser({ ...user, ...userData, role: userRole });
      setStatus("success");
      toast.success("Successfully logged in!");
      
      // Determine redirect path
      let redirectPath = getRoleRedirectPath(userRole);
      if (!userData) {
        redirectPath = "/signup/details";
      }

      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 2000);
    } catch (error) {
      console.error("Sign-in completion error:", error);
      setStatus("error");
      setErrorMessage(error.message || "Failed to complete sign-in.");
      toast.error("Sign-in failed.");
    } finally {
      setLoading(false);
    }
  }, [navigate, setUser]);

  useEffect(() => {
    const initSignIn = async () => {
      console.log("FinishLogin mounted. URL:", window.location.href);
      
      if (checkEmailSignInLink(window.location.href)) {
        const savedEmail = window.localStorage.getItem("emailForSignIn");
        console.log("Saved email found:", savedEmail);
        
        if (savedEmail) {
          setEmail(savedEmail);
          completeSignIn(savedEmail);
        } else {
          setStatus("needs-email");
        }
      } else {
        console.error("Not a valid email sign-in link");
        setStatus("error");
        setErrorMessage("Invalid or expired sign-in link. Please request a new one.");
      }
    };

    initSignIn();
  }, [completeSignIn]);

  const handleManualEmailSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email.");
      return;
    }
    completeSignIn(email);
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <AuthCard>
        <div className="text-center py-4">
          {status === "verifying" && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  <Mail className="absolute inset-0 m-auto text-primary" size={24} />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900">Verifying Security</h2>
                <p className="text-gray-500 text-sm">One moment while we confirm your identity...</p>
              </div>
            </div>
          )}

          {status === "needs-email" && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Mail className="text-amber-500" size={30} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900">Almost there</h2>
                <p className="text-gray-500 text-sm">Please confirm the email you used to request this link.</p>
              </div>
              
              <form onSubmit={handleManualEmailSubmit} className="space-y-4 text-left mt-6">
                <AuthInput
                  id="confirm-email"
                  label="Confirm Email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={Mail}
                />
                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : <>Complete Sign-in <ArrowRight size={18} /></>}
                </button>
              </form>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-6 animate-in zoom-in duration-500">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl shadow-emerald-100">
                  <CheckCircle2 size={48} className="text-emerald-500" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900">Welcome Back!</h2>
                <p className="text-gray-500 text-sm">Authentication successful. Redirecting to your dashboard...</p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl shadow-red-100">
                  <XCircle size={48} className="text-red-500" />
                </div>
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-gray-900">Sign-in Failed</h2>
                <p className="text-sm text-red-500 font-bold px-4">{errorMessage}</p>
              </div>
              <button 
                onClick={() => navigate("/login")}
                className="w-full py-4 bg-gray-900 text-white font-bold rounded-2xl flex items-center justify-center gap-2 mt-4"
              >
                Return to Login <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </AuthCard>
    </div>
  );
}
