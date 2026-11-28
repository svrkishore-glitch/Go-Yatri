import { LayoutDashboard, Map, Bus, Ticket, BookMarked, UserCircle, TrendingUp, Plus, Bell } from "lucide-react";
import RoleLayout from "./RoleLayout";

const operatorSidebarItems = [
  { label: "Dashboard", path: "/operator", icon: LayoutDashboard },
  { label: "Buses", path: "/operator/buses", icon: Bus },
  { label: "Routes", path: "/operator/routes", icon: Map },
  { label: "Create Trip", path: "/operator/create-trip", icon: Plus },
  { label: "Trips", path: "/operator/trips", icon: Ticket },
  { label: "Bookings", path: "/operator/bookings", icon: BookMarked },
  { label: "Notifications", path: "/operator/notifications", icon: Bell },
  { label: "Reports", path: "/operator/reports", icon: TrendingUp },
  { label: "Settings", path: "/operator/settings", icon: UserCircle },
];

export default function OperatorLayout({ children }) {
  return (
    <RoleLayout roleName="Operator" sidebarItems={operatorSidebarItems}>
      {children}
    </RoleLayout>
  );
}
