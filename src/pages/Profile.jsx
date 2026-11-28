import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { 
  LogOut, Shield, Bell, Globe, HelpCircle, 
  Settings as SettingsIcon, Ticket, Users, Tag, FileText,
  Save, X
} from "lucide-react";

import { useAuthStore } from "../store/authStore";
import { updateUserProfile, logout as authLogout } from "../services/authService";

import ProfileHeader from "../components/profile/ProfileHeader";
import SectionWrapper from "../components/profile/SectionWrapper";
import SettingsItem from "../components/profile/SettingsItem";
import ToggleSwitch from "../components/profile/ToggleSwitch";
import ActionList from "../components/profile/ActionList";
import EditProfileForm from "../components/profile/EditProfileForm";

export default function Profile() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuthStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "", dob: "", gender: "", nationality: "Indian"
  });

  const [prefs, setPrefs] = useState({
    emailAlerts: true, smsAlerts: true, fareAlerts: false, language: "English"
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || user.displayName || "",
        dob: user.dob || "",
        gender: user.gender || "",
        nationality: user.nationality || "Indian"
      });
    }
  }, [user]);

  const displayName = formData.name || user?.email?.split('@')[0] || 'User';
  const displayInitial = displayName !== 'User' ? displayName.charAt(0).toUpperCase() : null;

  const handleLogout = async () => {
    try {
      await authLogout();
      logout();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to log out");
    }
  };

  const handleSave = async () => {
    if (!user?.uid) {
      toast.error("User not found");
      return;
    }
    setIsLoading(true);
    try {
      await updateUserProfile(user.uid, formData);
      setUser({ ...user, ...formData });
      toast.success("Profile updated successfully");
      setIsEditing(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePref = (key) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const quickActions = [
    { label: "Bookings", sub: "Trip history", icon: Ticket, iconBg: "#EFF6FF", iconColor: "text-blue-500", onClick: () => navigate("/bookings") },
    { label: "Notifications", sub: "Alerts & updates", icon: Bell, iconBg: "#F0FDF4", iconColor: "text-green-500", onClick: () => navigate("/notifications") },
    { label: "Offers", sub: "Promo codes", icon: Tag, iconBg: "#FAF5FF", iconColor: "text-purple-500", onClick: () => navigate("/offers") },
    { label: "Saved", sub: "Traveler IDs", icon: Users, iconBg: "#FFF7ED", iconColor: "text-orange-500", onClick: () => navigate("/passengers") },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 md:pb-12">
      
      {/* Hero Header */}
      <ProfileHeader 
        user={user} 
        displayName={displayName} 
        displayInitial={displayInitial} 
        onEditClick={() => {
          setIsEditing(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }} 
      />

      {/* Main Content Container */}
      <div className="max-w-4xl mx-auto px-4 md:px-8 mt-6 md:-mt-6 relative z-20 space-y-6">
        
        {isEditing ? (
          /* EDIT PROFILE MODE */
          <EditProfileForm 
            initialData={{
              name: formData.name,
              email: user?.email,
              dob: formData.dob,
              gender: formData.gender,
              nationality: formData.nationality
            }}
            isLoading={isLoading}
            onCancel={() => setIsEditing(false)}
            onSave={async (updatedData) => {
              if (!user?.uid) {
                toast.error("User not found");
                return;
              }
              setIsLoading(true);
              try {
                await updateUserProfile(user.uid, updatedData);
                setUser({ ...user, ...updatedData });
                setFormData(updatedData);
                toast.success("Profile updated successfully");
                setIsEditing(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              } catch (error) {
                console.error(error);
                toast.error("Failed to update profile");
              } finally {
                setIsLoading(false);
              }
            }}
          />
        ) : (
          /* READ-ONLY OVERVIEW MODE */
          <>
            {/* Quick Actions Component */}
            <SectionWrapper className="md:hidden !bg-transparent !border-none !shadow-none">
              <ActionList actions={quickActions} />
            </SectionWrapper>

            <div className="hidden md:block">
              <ActionList actions={quickActions} />
            </div>

            {/* Account Settings */}
            <SectionWrapper title="Account Settings" icon={Shield} description="Manage your security and login details.">
              <SettingsItem 
                title="Personal Information" 
                subtitle="Name, DOB, Gender, Nationality"
                actionText="Edit"
                onClick={() => {
                  setIsEditing(true);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
              <SettingsItem 
                title="Login Password" 
                subtitle="••••••••"
                actionText="Update"
                onClick={() => navigate("/settings")}
              />
              <SettingsItem 
                title="Notifications" 
                subtitle="Manage your alerts and updates"
                actionText="View"
                onClick={() => navigate("/notifications")}
              />
              <SettingsItem 
                title="Two-Factor Authentication" 
                subtitle="Add an extra layer of security"
                value="Not Enabled"
                onClick={() => navigate("/settings")}
                isLast
              />
            </SectionWrapper>

            {/* Preferences */}
            <SectionWrapper title="Preferences" icon={SettingsIcon} description="Customize your GoYatri experience.">
              <SettingsItem title="Email Notifications" subtitle="Booking confirmations and alerts">
                <ToggleSwitch checked={prefs.emailAlerts} onChange={() => togglePref("emailAlerts")} />
              </SettingsItem>
              <SettingsItem title="Fare Drops & Promotions" subtitle="Get notified when prices drop">
                <ToggleSwitch checked={prefs.fareAlerts} onChange={() => togglePref("fareAlerts")} />
              </SettingsItem>
              <SettingsItem 
                title="Language" 
                value={prefs.language}
                onClick={() => toast("Language options coming soon!")}
                isLast
              />
            </SectionWrapper>

            {/* Support */}
            <SectionWrapper title="Support & Legal" icon={HelpCircle} description="We're here to help you 24/7.">
              <SettingsItem title="Help Center" subtitle="Get support for your bookings" onClick={() => navigate("/support")} />
              <SettingsItem title="FAQs" subtitle="Common questions answered" onClick={() => navigate("/faqs")} />
              <SettingsItem title="Privacy Policy & Terms" onClick={() => window.open("/terms", "_blank")} isLast />
            </SectionWrapper>

            {/* Logout Action */}
            <SectionWrapper>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-3 py-5 text-red-500 font-bold hover:bg-red-50 transition-colors group"
              >
                <LogOut size={20} className="group-hover:scale-110 transition-transform" />
                Log Out of GoYatri
              </button>
            </SectionWrapper>
          </>
        )}
      </div>
    </div>
  );
}
