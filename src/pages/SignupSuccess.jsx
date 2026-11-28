import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  CalendarCheck,
  Sparkles,
  Heart,
} from "lucide-react";
import AuthCard from "../components/auth/AuthCard";

const features = [
  {
    icon: CalendarCheck,
    title: "Easy Bookings",
    description: "Book buses, trains & flights in seconds",
    color: "text-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    icon: Sparkles,
    title: "Best Deals",
    description: "Exclusive offers curated just for you",
    color: "text-amber-500",
    bgColor: "bg-amber-50",
  },
  {
    icon: Heart,
    title: "Personalized",
    description: "Travel suggestions tailored to your taste",
    color: "text-rose-500",
    bgColor: "bg-rose-50",
  },
];

export default function SignupSuccess() {
  const location = useLocation();
  const navigate = useNavigate();
  const name = location.state?.name || "Traveller";

  // Auto-redirect to home after 4 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/");
    }, 4000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <AuthCard showSupport={false}>
      {/* Success Icon */}
      <div className="flex justify-center mb-5">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 flex items-center justify-center">
          <CheckCircle2 size={44} className="text-emerald-500" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-extrabold text-secondary">
          Account Created Successfully!
        </h2>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
          Welcome aboard, <span className="font-semibold text-gray-700">{name}</span>!
          Your GoYatri account is ready. Start exploring the best travel deals
          across India.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="space-y-3 mb-7">
        {features.map(({ icon: Icon, title, description, color, bgColor }) => (
          <div
            key={title}
            className="flex items-center gap-3.5 p-3.5 rounded-xl bg-gray-50/70 border border-gray-100"
          >
            <div
              className={`w-10 h-10 rounded-xl ${bgColor} flex items-center justify-center shrink-0`}
            >
              <Icon size={20} className={color} />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-secondary">{title}</h4>
              <p className="text-xs text-gray-400 mt-0.5">{description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CTA Button */}
      <Link
        to="/"
        className="w-full py-4 bg-primary hover:bg-primary-dark text-white text-base font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
      >
        Continue to Home
      </Link>
    </AuthCard>
  );
}
