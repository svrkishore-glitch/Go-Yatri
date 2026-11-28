import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  User,
  Calendar,
  Mail,
  Lock,
  Loader2,
  Shield,
  Clock,
  CheckCircle2,
} from "lucide-react";
import AuthInput from "../components/auth/AuthInput";
import AuthCard from "../components/auth/AuthCard";
import GenderSelect from "../components/auth/GenderSelect";
import PasswordStrength, {
  rules as passwordRules,
} from "../components/auth/PasswordStrength";
import { useAuthStore } from "../store/authStore";
import { saveUserDetails } from "../services/authService";
import { auth } from "../firebase/firebaseConfig";
import { updateEmail, updatePassword, EmailAuthProvider, linkWithCredential } from "firebase/auth";
import toast from "react-hot-toast";

export default function UserDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();
  
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState(auth.currentUser?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = "Full name is required";
    }
    if (!dob) {
      newErrors.dob = "Date of birth is required";
    }
    if (!gender) {
      newErrors.gender = "Please select your gender";
    }
    
    // Password validation (only if not using social login, but we'll keep it for account security)
    if (!password) {
      newErrors.password = "Password is required";
    } else {
      const failedRules = passwordRules.filter((r) => !r.test(password));
      if (failedRules.length > 0) {
        newErrors.password = "Please meet all password requirements";
      }
    }
    if (password !== confirmPassword) {
      newErrors.confirm = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleCreateAccount(e) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("No authenticated user found. Please restart signup.");
      }

      // Link Email and Password if it's a new passwordless user
      if (password) {
        try {
          await updatePassword(currentUser, password);
        } catch (pwError) {
          console.warn("Password update failed, user might need recent login", pwError);
        }
      }

      const profileData = {
        uid: currentUser.uid,
        name,
        email: currentUser.email,
        dob,
        gender,
        role: "user",
      };

      await saveUserDetails(profileData);

      setUser(profileData);
      toast.success("Profile completed successfully!");
      navigate("/");
    } catch (error) {
      console.error("Signup details error:", error);
      toast.error(error.message || "Failed to save details.");
    } finally {
      setLoading(false);
    }
  }

  const allPasswordRulesPassed = passwordRules.every((r) => r.test(password));
  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  if (!auth.currentUser) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4">
        <AuthCard>
          <div className="text-center py-8">
            <p className="text-gray-500 mb-6">Authentication required. Please start over.</p>
            <Link to="/signup" className="w-full py-4 bg-primary text-white font-bold rounded-2xl block">
              Back to Signup
            </Link>
          </div>
        </AuthCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <AuthCard>
        <div className="mb-8">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Tell Us About You</h2>
          <p className="text-gray-500 mt-2 font-medium">Almost there! We just need a few more details.</p>
        </div>

        <form onSubmit={handleCreateAccount} className="space-y-6">
          <AuthInput
            id="user-name"
            label="Full Name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errors.name}
            icon={User}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-gray-700">Date of Birth</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary focus:bg-white outline-none transition-all"
              />
            </div>
            {errors.dob && <p className="text-xs text-red-500 font-bold mt-1">{errors.dob}</p>}
          </div>

          <GenderSelect
            value={gender}
            onChange={setGender}
            error={errors.gender}
          />

          <div className="pt-4 border-t border-gray-50">
            <h4 className="text-sm font-black text-gray-900 mb-4 uppercase tracking-wider">Account Security</h4>
            <div className="space-y-4">
              <AuthInput
                id="user-password"
                label="Set Password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                icon={Lock}
                showPasswordToggle
                passwordVisible={showPassword}
                onTogglePassword={() => setShowPassword(!showPassword)}
              />
              <PasswordStrength password={password} />
              
              <AuthInput
                id="user-confirm-password"
                label="Confirm Password"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirm}
                icon={Lock}
                showPasswordToggle
                passwordVisible={showConfirm}
                onTogglePassword={() => setShowConfirm(!showConfirm)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !allPasswordRulesPassed || !passwordsMatch}
            className="w-full py-4 bg-gray-900 hover:bg-black text-white text-base font-bold rounded-2xl shadow-xl shadow-gray-900/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : "Complete Profile"}
          </button>
        </form>
      </AuthCard>
    </div>
  );
}
