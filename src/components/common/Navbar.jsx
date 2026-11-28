import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Tag,
  Headphones,
  Home,
  CalendarCheck,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { logout as firebaseLogout } from "../../services/authService";
import UserMenu from "./UserMenu";
import NotificationBell from "../notifications/NotificationBell";

const navLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "Offers", href: "/offers", icon: Tag },
  { name: "My Bookings", href: "/bookings", icon: CalendarCheck },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await firebaseLogout();
      setShowUserMenu(false);
      setMobileMenuOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      {/* Desktop Navbar */}
      <nav className="hidden md:flex items-center justify-between max-w-7xl mx-auto px-6 h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-9 object-contain" />
          <span className="text-xl font-extrabold tracking-tight">
            <span className="text-primary">Go</span>
            <span className="text-secondary">Yatri</span>
          </span>
        </Link>

        {/* Center Navigation */}
        <div className="flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-primary rounded-lg hover:bg-primary/5 transition-all duration-200"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3 relative" ref={menuRef}>
          <Link to="/support" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary rounded-lg hover:bg-primary/5 transition-all duration-200">
            <Headphones size={18} />
            <span>Support</span>
          </Link>
          {isAuthenticated ? (
            <>
              <NotificationBell role="user" />
              <UserMenu 
                user={user} 
                showMenu={showUserMenu} 
                setShowMenu={setShowUserMenu} 
                handleLogout={handleLogout} 
              />
            </>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              Login 
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Navbar */}
      <nav className="flex md:hidden items-center justify-between px-4 h-14">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 -ml-2 text-gray-700 hover:text-primary rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="flex items-center gap-1.5">
          <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-7 object-contain" />
          <span className="text-lg font-extrabold tracking-tight">
            <span className="text-primary">Go</span>
            <span className="text-secondary">Yatri</span>
          </span>
        </Link>

        <div className="flex items-center">
          {isAuthenticated && (
            <div className="-mr-2">
              <NotificationBell role="user" />
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 w-72 h-full bg-white z-50 md:hidden shadow-2xl animate-slideIn">
            <div className="p-5 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                  <img src="https://res.cloudinary.com/dacpvmktd/image/upload/v1778392881/GoYatri_ltzrmc.png" alt="GoYatri" className="h-8 object-contain" />
                  <span className="text-lg font-extrabold">
                    <span className="text-primary">Go</span>
                    <span className="text-secondary">Yatri</span>
                  </span>
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className="py-3 px-3">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-gray-700 hover:text-primary rounded-xl hover:bg-primary/5 transition-all"
                  >
                    <Icon size={18} className="text-gray-400" />
                    <span className="flex-1">{link.name}</span>
                    <ChevronRight size={16} className="text-gray-300" />
                  </Link>
                );
              })}
            </div>
            <div className="px-5 mt-4">
              {isAuthenticated ? (
                <UserMenu 
                  user={user} 
                  showMenu={true} 
                  setShowMenu={setMobileMenuOpen} 
                  handleLogout={handleLogout} 
                  isMobile={true}
                />
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center px-5 py-3 bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-semibold rounded-xl shadow-md shadow-primary/25"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .animate-slideIn {
          animation: slideIn 0.25s ease-out;
        }
      `}</style>
    </header>
  );
}
