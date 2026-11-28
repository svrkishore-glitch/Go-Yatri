import { Link } from "react-router-dom";
import { User, LogOut, ChevronDown, CalendarCheck, Bell } from "lucide-react";

export default function UserMenu({ user, showMenu, setShowMenu, handleLogout, isMobile = false }) {
  const displayName = user?.name || user?.displayName || user?.email?.split('@')[0] || 'User';
  const displayInitial = displayName !== 'User' ? displayName.charAt(0).toUpperCase() : null;

  if (isMobile) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3 px-3 py-3 mb-2 bg-gray-50 rounded-xl">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-dark text-white flex items-center justify-center font-bold text-lg overflow-hidden">
            {user?.photoURL ? (
              <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              displayInitial || <User size={20} />
            )}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-gray-900 truncate">{displayName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || 'No email provided'}</p>
          </div>
        </div>
        <Link
          to="/profile"
          onClick={() => setShowMenu(false)}
          className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-gray-700 hover:text-primary rounded-xl hover:bg-primary/5 transition-all"
        >
          <User size={18} className="text-gray-400" />
          <span>Profile</span>
        </Link>
        <Link
          to="/notifications"
          onClick={() => setShowMenu(false)}
          className="flex items-center gap-3 px-3 py-3 text-sm font-medium text-gray-700 hover:text-primary rounded-xl hover:bg-primary/5 transition-all"
        >
          <Bell size={18} className="text-gray-400" />
          <span>Notifications</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full text-center px-5 py-3 bg-red-50 text-red-600 hover:bg-red-100 text-sm font-semibold rounded-xl transition-colors mt-2"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary rounded-lg hover:bg-primary/5 transition-all duration-200"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark text-white flex items-center justify-center font-bold overflow-hidden">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
          ) : (
            displayInitial || <User size={16} />
          )}
        </div>
        <ChevronDown size={16} className={`transition-transform duration-200 ${showMenu ? 'rotate-180' : ''}`} />
      </button>
      
      {showMenu && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-100 mb-1">
            <p className="text-sm font-bold text-gray-900 truncate">{displayName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || 'No email provided'}</p>
          </div>
          <Link to="/bookings" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors">
            <CalendarCheck size={16} /> My Bookings
          </Link>
          <Link to="/profile" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors">
            <User size={16} /> Profile
          </Link>
          <Link to="/notifications" onClick={() => setShowMenu(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors">
            <Bell size={16} /> Notifications
          </Link>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors mt-1 border-t border-gray-100 pt-2">
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
