import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Lock, Loader2, KeyRound } from "lucide-react";
import AuthCard from "../components/auth/AuthCard";
import AuthInput from "../components/auth/AuthInput";
import PasswordStrength, {
  rules,
  getStrength,
} from "../components/auth/PasswordStrength";
import { useAuthStore } from "../store/authStore";
import { auth } from "../firebase/firebaseConfig";
import { updatePassword } from "firebase/auth";
import toast from "react-hot-toast";

export default function CreateNewPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const email = location.state?.email || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const newErrors = {};

    if (!password) {
      newErrors.password = "Password is required";
    } else {
      const failedRules = rules.filter((r) => !r.test(password));
      if (failedRules.length > 0) {
        newErrors.password = "Please meet all password requirements";
      }
    }

    if (!confirmPassword) {
      newErrors.confirm = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirm = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleReset(e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("Session expired. Please start the reset flow again.");
      }

      await updatePassword(currentUser, password);
      
      toast.success("Password updated successfully!");

      // Auto-redirect to home if logged in (came from settings), else show success screen
      if (user) {
        navigate("/");
      } else {
        navigate("/reset-success");
      }
    } catch (err) {
      console.error("Password reset error:", err);
      setErrors({ password: err.message || "Failed to reset password. Please try again." });
      if (err.code === "auth/requires-recent-login") {
        toast.error("Security timeout. Please verify again.");
        navigate("/forgot-password");
      }
    } finally {
      setLoading(false);
    }
  }

  // Redirect if no email in state
  if (!email) {
    return (
      <AuthCard>
        <div className="py-4 text-center">
          <p className="mb-4 text-sm text-gray-500">
            Session expired. Please start the password reset flow again.
          </p>
          <Link
            to="/forgot-password"
            className="text-sm font-semibold transition-colors text-primary hover:text-primary-dark"
          >
            Go to Forgot Password
          </Link>
        </div>
      </AuthCard>
    );
  }

  const strength = getStrength(password);
  const allRulesPassed = rules.every((r) => r.test(password));
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  return (
    <AuthCard>
      {/* Icon */}
      <div className="flex justify-center mb-5">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/5">
          <KeyRound size={30} className="text-emerald-500" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-7">
        <h2 className="text-2xl font-extrabold text-secondary">
          Create New Password
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          Your new password must be different from previously used passwords.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleReset} className="space-y-5">
        {/* New Password */}
        <div>
          <AuthInput
            id="new-password"
            label="New Password"
            type="password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: "" }));
            }}
            error={errors.password}
            icon={Lock}
            showPasswordToggle
            passwordVisible={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
          />
          <PasswordStrength password={password} />
        </div>

        {/* Confirm Password */}
        <div>
          <AuthInput
            id="confirm-password"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (errors.confirm) setErrors((p) => ({ ...p, confirm: "" }));
            }}
            error={errors.confirm}
            icon={Lock}
            showPasswordToggle
            passwordVisible={showConfirm}
            onTogglePassword={() => setShowConfirm(!showConfirm)}
          />
          {/* Match indicator */}
          {confirmPassword && !errors.confirm && (
            <p
              className={`text-xs mt-1.5 pl-1 font-medium ${
                passwordsMatch ? "text-emerald-500" : "text-amber-500"
              }`}
            >
              {passwordsMatch
                ? "✓ Passwords match"
                : "Passwords do not match yet"}
            </p>
          )}
        </div>

        {/* Reset Button */}
        <button
          type="submit"
          disabled={loading || !allRulesPassed || !passwordsMatch}
          className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              <span>Resetting Password...</span>
            </>
          ) : (
            "Reset Password"
          )}
        </button>
      </form>

      {/* Back to Login */}
      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="text-sm font-semibold text-gray-400 transition-colors hover:text-primary"
        >
          ← Back to Login
        </Link>
      </div>
    </AuthCard>
  );
}
