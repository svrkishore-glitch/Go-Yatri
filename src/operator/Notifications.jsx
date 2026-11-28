import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Bell, AlertTriangle, CheckCircle2, 
  X, Inbox, Sparkles, ShieldAlert,
  Ticket
} from "lucide-react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { subscribeToNotifications, markNotificationAsRead, markAllAsRead, deleteNotification } from "../services/notificationService";

const TABS = [
  { id: "All", label: "All", icon: Inbox },
  { id: "Unread", label: "Unread", icon: Bell },
  { id: "Bookings", label: "Bookings", icon: Ticket },
  { id: "Alerts", label: "Alerts", icon: ShieldAlert }
];

export default function OperatorNotifications() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    
    setIsLoading(true);
    const unsubscribe = subscribeToNotifications(user.uid, 'operator', (data) => {
      setNotifications(data);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleMarkAsRead = async (id) => {
    await markNotificationAsRead(id);
  };

  const handleMarkAllAsRead = async () => {
    if (user?.uid) {
      await markAllAsRead(user.uid, 'operator');
    }
  };

  const removeNotification = async (id, e) => {
    e.stopPropagation();
    await deleteNotification(id);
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

  const getDateGroup = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0 && date.getDate() === now.getDate()) return "Today";
    if (diffDays <= 1) return "Yesterday";
    return "Older";
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      if (activeTab === "Unread") return !n.isRead;
      if (activeTab === "Bookings") return n.type === "booking";
      if (activeTab === "Alerts") return n.type === "alert" || n.type === "cancellation";
      return true;
    });
  }, [notifications, activeTab]);

  const groupedNotifications = useMemo(() => {
    const groups = { Today: [], Yesterday: [], Older: [] };
    filteredNotifications.forEach(n => {
      const group = getDateGroup(n.createdAt);
      if (groups[group]) {
        groups[group].push(n);
      } else {
        groups.Older.push(n);
      }
    });
    return groups;
  }, [filteredNotifications]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <OperatorLayout>
      <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm mb-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
              <Bell size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">Notifications</h2>
              <p className="text-sm font-medium text-gray-500 mt-1">
                You have <span className="text-primary font-bold">{unreadCount}</span> unread messages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="hidden md:flex items-center gap-2 px-6 py-3 text-sm font-bold bg-gray-900 text-white hover:bg-primary rounded-xl transition-all duration-200"
              >
                <CheckCircle2 size={18} />
                Mark all as read
              </button>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-4 mt-8 border-b border-gray-100 overflow-x-auto pb-0 scrollbar-hide">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-4 text-sm font-bold transition-all duration-300 border-b-2 whitespace-nowrap ${
                  isActive 
                    ? "text-primary border-primary" 
                    : "text-gray-500 border-transparent hover:text-gray-900 hover:border-gray-200"
                }`}
              >
                <Icon size={16} className={isActive ? "text-primary" : "text-gray-400"} />
                {tab.label}
                {tab.id === "Unread" && unreadCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 bg-primary text-white text-[10px] rounded-full min-w-[18px]">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTENT */}
      <div>
        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-24 gap-4 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
              <Bell className="absolute inset-0 m-auto text-primary/40 animate-pulse" size={24} />
            </div>
            <p className="text-gray-500 font-bold animate-pulse">Syncing your alerts...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center bg-white rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div className="w-24 h-24 bg-gray-50 rounded-3xl flex items-center justify-center mb-6">
              <Sparkles className="text-primary/40 w-12 h-12" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">
              {activeTab === "Unread" ? "You're all caught up!" : "Nothing to see here"}
            </h3>
            <p className="text-gray-500 max-w-xs mx-auto text-sm font-medium leading-relaxed">
              {activeTab === "Unread" 
                ? "You've read all your recent notifications."
                : "Your notification inbox is empty. Booking alerts will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {["Today", "Yesterday", "Older"].map(group => {
              const groupItems = groupedNotifications[group];
              if (!groupItems || groupItems.length === 0) return null;

              return (
                <div key={group} className="animate-fadeIn">
                  <div className="flex items-center gap-3 mb-4 px-1">
                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">{group}</h3>
                    <div className="h-px bg-gray-200 flex-1" />
                  </div>
                  <div className="grid gap-4">
                    {groupItems.map((notif, idx) => (
                      <NotificationCard 
                        key={notif.id} 
                        notification={notif} 
                        timeAgo={timeAgo(notif.createdAt)}
                        onRead={() => handleMarkAsRead(notif.id)}
                        onRemove={(e) => removeNotification(notif.id, e)}
                        navigate={navigate}
                        index={idx}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
        }
      `}</style>
    </OperatorLayout>
  );
}

function NotificationCard({ notification, timeAgo, onRead, onRemove, navigate, index }) {
  const { isRead, type, title, message, relatedId } = notification;

  const getStyle = () => {
    switch(type) {
      case 'booking': return { 
        icon: Ticket, 
        color: 'text-blue-600', 
        bg: 'bg-blue-50',
      };
      case 'alert':
      case 'cancellation': return { 
        icon: AlertTriangle, 
        color: 'text-red-600', 
        bg: 'bg-red-50',
      };
      default: return { 
        icon: Bell, 
        color: 'text-primary', 
        bg: 'bg-orange-50',
      };
    }
  };

  const style = getStyle();
  const Icon = style.icon;

  const handleClick = () => {
    if (!isRead) onRead();
    if (relatedId && (type === 'booking' || type === 'cancellation')) {
      navigate('/operator/bookings');
    }
  };

  return (
    <div 
      onClick={handleClick}
      style={{ animationDelay: `${index * 50}ms` }}
      className={`group relative flex items-start gap-4 p-5 rounded-[2rem] border transition-all duration-300 cursor-pointer animate-fadeIn ${
        isRead 
          ? 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-lg' 
          : 'bg-white border-primary/20 shadow-lg shadow-primary/5 hover:shadow-primary/10'
      }`}
    >
      {!isRead && (
        <div className="absolute top-5 right-5 w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
      )}

      <div className={`w-14 h-14 rounded-2xl ${style.bg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
        <Icon size={24} className={style.color} />
      </div>

      <div className="flex-1 min-w-0 pr-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 mb-2">
          <h4 className={`text-base font-black truncate ${isRead ? 'text-gray-700' : 'text-gray-900'}`}>
            {title}
          </h4>
          <span className="text-[11px] font-bold text-gray-400 whitespace-nowrap bg-gray-50 px-3 py-1 rounded-full">
            {timeAgo}
          </span>
        </div>
        
        <p className={`text-sm leading-relaxed ${isRead ? 'text-gray-500 font-medium' : 'text-gray-700 font-bold'}`}>
          {message}
        </p>
      </div>

      <button 
        onClick={(e) => {
          e.stopPropagation();
          onRemove(e);
        }}
        className="absolute bottom-5 right-5 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200"
      >
        <X size={16} />
      </button>
    </div>
  );
}
