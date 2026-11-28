import Navbar from "../components/common/Navbar";
import BottomNav from "../components/common/BottomNav";

export default function DashboardLayout({ children, activeTab = "bookings" }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Global Navbar for Desktop */}
      <div className="hidden md:block">
        <Navbar />
      </div>

      {/* Page Content */}
      <div className="flex-1 pb-20 md:pb-0">
        {children}
      </div>

      {/* Mobile Bottom Nav */}
      <BottomNav activeItem={activeTab} />
    </div>
  );
}
