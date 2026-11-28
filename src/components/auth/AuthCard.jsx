import { Link } from "react-router-dom";
import { ShieldCheck, Clock, Headphones } from "lucide-react";

const trustBadges = [
  { icon: ShieldCheck, label: "Secure Payments" },
  { icon: Clock, label: "24/7 Booking" },
  { icon: Headphones, label: "Live Support" },
];

/**
 * Shared auth page layout — centered card on mobile, split screen on desktop.
 * Reused across Forgot Password, OTP, Create Password, and Reset Success pages.
 */
export default function AuthCard({ children }) {
  return (
    <div className="min-h-screen flex bg-surface">
      
      {/* ========== LEFT PANEL (Desktop) ========== */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        <img src="/images/login-bg.png" alt="Travel" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A]/90 via-[#1E293B]/80 to-primary/90" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-12 object-contain" />
            <span className="text-3xl font-extrabold tracking-tight text-white">
              Go<span className="text-primary-light">Yatri</span>
            </span>
          </Link>

          <div className="space-y-6 max-w-lg">
            <h1 className="text-5xl font-black text-white leading-[1.1]">
              Secure Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-primary">Journey.</span>
            </h1>
            <p className="text-white/80 text-lg leading-relaxed font-medium">
              We take your security seriously. Follow the steps to safely recover your GoYatri account.
            </p>
          </div>

          <div className="flex items-center gap-8">
            {trustBadges.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                  <Icon size={18} className="text-white" />
                </div>
                <span className="text-white/90 text-sm font-bold">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========== RIGHT PANEL (Form) ========== */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 relative">
        <div className="w-full max-w-[420px] relative z-10">
          
          {/* Mobile Logo */}
          <div className="flex lg:hidden justify-center mb-8">
            <Link to="/" className="flex items-center gap-2">
              <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-10 object-contain" />
              <span className="text-2xl font-extrabold tracking-tight">
                <span className="text-primary">Go</span>
                <span className="text-secondary">Yatri</span>
              </span>
            </Link>
          </div>

          <div className="bg-white rounded-[2rem] shadow-2xl shadow-gray-200/50 p-8 border border-gray-100">
            {children}
          </div>
          
        </div>
      </div>
    </div>
  );
}
