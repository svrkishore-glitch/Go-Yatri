import { LayoutDashboard, Users, BookMarked, Tag, BarChart3, Shield, IndianRupee, Bell } from "lucide-react";
import RoleLayout from "../../layouts/RoleLayout";

const adminSidebarItems = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Users", path: "/admin/users", icon: Users },
  { label: "Operators", path: "/admin/operators", icon: Shield },
  { label: "Bookings", path: "/admin/bookings", icon: BookMarked },
  { label: "Offers", path: "/admin/offers", icon: Tag },

  { label: "Notifications", path: "/admin/notifications", icon: Bell },
  { label: "Reports", path: "/admin/reports", icon: BarChart3 },
  { label: "Revenue", path: "/admin/revenue", icon: IndianRupee },
  { label: "Settings", path: "/admin/settings", icon: Shield },
];

export default function AdminLayout({ children }) {
  return (
    <RoleLayout roleName="Admin" sidebarItems={adminSidebarItems}>
      {children}
    </RoleLayout>
  );
}
