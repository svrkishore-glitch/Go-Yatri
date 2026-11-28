import { Link } from "react-router-dom";
import { CheckCircle2, Headphones } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import { useAuthStore } from "../store/authStore";

export default function ResetSuccess() {
  const { user } = useAuthStore();

  return (
    <AuthCard showSupport={false}>
      {/* Success Icon */}
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 flex items-center justify-center">
          <CheckCircle2 size={44} className="text-emerald-500" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold text-secondary">
          Password Reset Successful!
        </h2>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
          Your password has been updated successfully. You can now use your new
          password to log in to your GoYatri account.
        </p>
      </div>

      {/* Action Button */}
      <Link
        to={user ? "/" : "/login"}
        className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
      >
        {user ? "Return to Home" : "Go to Login"}
      </Link>

      {/* Support Link */}
      <div className="text-center mt-6">
        <button className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-primary transition-colors">
          <Headphones size={14} />
          <span>Need help? Contact Support</span>
        </button>
      </div>
    </AuthCard>
  );
}
