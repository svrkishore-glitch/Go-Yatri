import { useNavigate, useLocation } from "react-router-dom";
import {
  Home as HomeIcon,
  CalendarCheck,
  Tag,
  User as UserIcon,
  Settings as SettingsIcon
} from "lucide-react";

const navItems = [
  { label: "Home", id: "home", href: "/" },
  { label: "Bookings", id: "bookings", href: "/bookings" },
  { label: "Offers", id: "offers", href: "/offers" },
  { label: "Settings", id: "settings", href: "/settings" },
  { label: "Profile", id: "profile", href: "/profile" },
];

function NavIcon({ id, size, strokeWidth }) {
  const props = { size, strokeWidth };
  if (id === "home") return <HomeIcon {...props} />;
  if (id === "bookings") return <CalendarCheck {...props} />;
  if (id === "offers") return <Tag {...props} />;
  if (id === "settings") return <SettingsIcon {...props} />;
  if (id === "profile") return <UserIcon {...props} />;
  return null;
}

function getActiveFromPath(pathname) {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/bookings")) return "bookings";
  if (pathname.startsWith("/offers")) return "offers";
  if (pathname.startsWith("/settings")) return "settings";
  if (pathname.startsWith("/profile")) return "profile";
  return "home";
}

export default function BottomNav({ activeItem }) {
  const navigate = useNavigate();
  const location = useLocation();
  const active = activeItem || getActiveFromPath(location.pathname);

  return (
    <nav
      id="bottom-nav"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] pb-safe"
    >
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              type="button"
              onClick={() => navigate(item.href)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors border-0 bg-transparent cursor-pointer ${
                isActive
                  ? "text-primary"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <NavIcon id={item.id} size={20} strokeWidth={isActive ? 2.5 : 1.5} />
              <span
                className={`text-[10px] ${
                  isActive ? "font-bold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
