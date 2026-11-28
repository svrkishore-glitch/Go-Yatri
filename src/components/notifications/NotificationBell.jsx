import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Bell, Check, Clock, AlertCircle, BookMarked, Wallet, Plane } from "lucide-react";
import { subscribeToNotifications, markNotificationAsRead, markAllAsRead } from "../../services/notificationService";
import { useAuthStore } from "../../store/authStore";

export default function NotificationBell({ role = "user" }) {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!user?.uid) return;
    
    // Subscribe to real-time updates
    const unsubscribe = subscribeToNotifications(user.uid, role, (data) => {
      setNotifications(data);
    });

    return () => unsubscribe();
  }, [user, role]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  
  // Only show top 5 in dropdown
  const previewList = notifications.slice(0, 5);

  const getIcon = (type) => {
    switch (type) {
      case 'booking': return <BookMarked size={16} className="text-blue-500" />;
      case 'cancellation': return <AlertCircle size={16} className="text-red-500" />;
      case 'commission': return <Wallet size={16} className="text-green-500" />;
      case 'alert': return <AlertCircle size={16} className="text-orange-500" />;
      default: return <Bell size={16} className="text-gray-500" />;
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case 'booking': return "bg-blue-50";
      case 'cancellation': return "bg-red-50";
      case 'commission': return "bg-green-50";
      case 'alert': return "bg-orange-50";
      default: return "bg-gray-50";
    }
  };

  const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return `${diffDays}d ago`;
  };

  const handleMarkAsRead = async (e, id) => {
    e.stopPropagation();
    await markNotificationAsRead(id);
  };

  const handleMarkAllRead = async (e) => {
    e.stopPropagation();
    if (unreadCount > 0) {
      await markAllAsRead(user.uid, role);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[14px] h-[14px] px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-gray-100 z-50 overflow-hidden transform origin-top-right transition-all">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-bold text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
              >
                Mark all as read
              </button>
            )}
          </div>
          
          <div className="max-h-[400px] overflow-y-auto">
            {previewList.length > 0 ? (
              <div className="divide-y divide-gray-50">
                {previewList.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`px-4 py-3.5 hover:bg-gray-50 transition-colors flex gap-3 ${!notif.isRead ? 'bg-orange-50/30' : ''}`}
                    onClick={() => {
                      if (!notif.isRead) markNotificationAsRead(notif.id);
                      setIsOpen(false);
                    }}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${getIconBg(notif.type)}`}>
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-0.5">
                        <p className={`text-sm truncate pr-2 ${!notif.isRead ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>
                          {notif.title}
                        </p>
                        <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap shrink-0 mt-0.5">
                          {timeAgo(notif.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-snug line-clamp-2">{notif.message}</p>
                    </div>
                    {!notif.isRead && (
                      <div className="flex flex-col justify-center shrink-0 pl-1">
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <Bell size={24} className="text-gray-300" />
                </div>
                <p className="text-sm font-semibold text-gray-900">All caught up!</p>
                <p className="text-xs text-gray-500 mt-1">You have no new notifications.</p>
              </div>
            )}
          </div>

          <div className="p-3 border-t border-gray-100 bg-gray-50/50">
            <Link 
              to={role === 'user' ? '/notifications' : `/${role}/notifications`}
              onClick={() => setIsOpen(false)}
              className="block w-full py-2 text-center text-xs font-bold text-gray-600 hover:text-primary transition-colors"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
