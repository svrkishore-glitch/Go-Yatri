import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { 
  Shield, Bell, CreditCard, Lock, Smartphone, 
  Globe, HelpCircle, FileText, LogOut, User,
  CheckCircle2, AlertCircle, Eye, Moon, Settings as SettingsIcon
} from "lucide-react";

import { useAuthStore } from "../store/authStore";
import { logout as authLogout } from "../services/authService";

import SectionWrapper from "../components/profile/SectionWrapper";
import SettingsItem from "../components/profile/SettingsItem";
import ToggleSwitch from "../components/profile/ToggleSwitch";

export default function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  
  const [notifs, setNotifs] = useState({ 
    booking: true, 
    offers: false, 
    reminders: true,
    whatsapp: true
  });
  
  const [prefs, setPrefs] = useState({
    language: "English",
    currency: "INR (₹)",
    theme: "System"
  });

  const displayName = user?.name || user?.displayName || user?.email?.split('@')[0] || 'User';
  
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

  const toggleNotif = (key) => setNotifs(p => ({ ...p, [key]: !p[key] }));

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* HEADER */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm md:shadow-none">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage your account preferences and configurations</p>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-12 space-y-6 md:space-y-8">

        {/* 1. Account Settings */}
        <SectionWrapper title="Account Settings" icon={User} description="Manage your personal information.">
          <div className="p-4 md:p-5 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-lg">{displayName.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <p className="text-base font-bold text-gray-900">{displayName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-sm text-gray-500">{user?.email || 'No email linked'}</p>
                  {user?.email && <CheckCircle2 size={14} className="text-green-500" />}
                </div>
              </div>
            </div>
            <button 
              onClick={() => navigate('/profile')}
              className="px-4 py-2 text-sm font-bold text-primary bg-primary/10 hover:bg-primary hover:text-white rounded-xl transition-colors"
            >
              Edit Profile
            </button>
          </div>
          
          <SettingsItem 
            title="Linked Accounts" 
            subtitle="Google, Facebook" 
            onClick={() => toast("Social linking coming soon!")}
            isLast
          />
        </SectionWrapper>

        {/* 2. Privacy & Security */}
        <SectionWrapper title="Privacy & Security" icon={Shield} description="Keep your account safe.">
          <SettingsItem 
            icon={Lock} iconColor="text-gray-600" iconBg="bg-gray-100"
            title="Change Password" 
            subtitle="Update your login password securely" 
            onClick={() => navigate('/forgot-password')}
          />
          <SettingsItem 
            icon={Smartphone} iconColor="text-blue-600" iconBg="bg-blue-50"
            title="Two-Factor Authentication (2FA)" 
            subtitle="Add an extra layer of security" 
            value={<span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">Off</span>}
            onClick={() => toast("2FA setup coming soon!")}
          />
          <SettingsItem 
            icon={Eye} iconColor="text-purple-600" iconBg="bg-purple-50"
            title="Active Sessions" 
            subtitle="Manage devices logged into your account" 
            onClick={() => toast("Device management coming soon!")}
            isLast
          />
        </SectionWrapper>

        {/* 3. Notification Preferences */}
        <SectionWrapper title="Notification Preferences" icon={Bell} description="Control how GoYatri contacts you.">
          <SettingsItem title="Booking Updates" subtitle="Receive tickets and status changes">
            <ToggleSwitch checked={notifs.booking} onChange={() => toggleNotif("booking")} />
          </SettingsItem>
          <SettingsItem title="Offers & Promotions" subtitle="Get exclusive deals and discounts">
            <ToggleSwitch checked={notifs.offers} onChange={() => toggleNotif("offers")} />
          </SettingsItem>
          <SettingsItem title="Trip Reminders" subtitle="Get reminded before your journey" isLast>
            <ToggleSwitch checked={notifs.reminders} onChange={() => toggleNotif("reminders")} />
          </SettingsItem>
        </SectionWrapper>

        {/* 4. Payment Settings */}
        <SectionWrapper title="Payment Settings" icon={CreditCard} description="Manage your saved cards and wallets.">
          <div className="p-6 md:p-8 flex flex-col items-center justify-center text-center bg-gray-50/50">
            <div className="w-16 h-16 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center mb-4">
              <CreditCard size={28} className="text-gray-300" />
            </div>
            <h4 className="text-sm font-bold text-gray-900 mb-1">No payment methods saved</h4>
            <p className="text-xs text-gray-500 max-w-xs mb-4">Save your cards or UPI details for faster, seamless checkouts.</p>
            <button className="px-5 py-2 text-sm font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors shadow-sm">
              Add Payment Method
            </button>
          </div>
        </SectionWrapper>

        {/* 5. App Preferences */}
        <SectionWrapper title="App Preferences" icon={SettingsIcon} description="Customize your experience.">
          <div className="p-4 md:p-5 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                <Globe size={20} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Language</p>
                <p className="text-xs text-gray-500">Select your preferred language</p>
              </div>
            </div>
            <select 
              value={prefs.language} 
              onChange={e => setPrefs({...prefs, language: e.target.value})}
              className="text-sm font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Tamil</option>
            </select>
          </div>
          
          <div className="p-4 md:p-5 flex items-center justify-between border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                <span className="text-lg font-bold text-emerald-600">₹</span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Currency</p>
                <p className="text-xs text-gray-500">Display prices in</p>
              </div>
            </div>
            <select 
              value={prefs.currency} 
              onChange={e => setPrefs({...prefs, currency: e.target.value})}
              className="text-sm font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            >
              <option>INR (₹)</option>
              <option>USD ($)</option>
              <option>EUR (€)</option>
            </select>
          </div>

          <div className="p-4 md:p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                <Moon size={20} className="text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">Theme</p>
                <p className="text-xs text-gray-500">Light or Dark mode</p>
              </div>
            </div>
            <select 
              value={prefs.theme} 
              onChange={e => setPrefs({...prefs, theme: e.target.value})}
              className="text-sm font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            >
              <option>System</option>
              <option>Light</option>
              <option>Dark</option>
            </select>
          </div>
        </SectionWrapper>

        {/* 6. Support & Legal */}
        <SectionWrapper title="Support & Legal" icon={HelpCircle} description="Get help and read our policies.">
          <SettingsItem 
            icon={HelpCircle} iconColor="text-blue-500" iconBg="bg-blue-50"
            title="Help Center" subtitle="24/7 customer support" onClick={() => navigate('/support')} 
          />
          <SettingsItem 
            icon={AlertCircle} iconColor="text-orange-500" iconBg="bg-orange-50"
            title="FAQ's" subtitle="Common questions answered" onClick={() => navigate('/faqs')} 
          />
          <SettingsItem 
            icon={FileText} iconColor="text-gray-600" iconBg="bg-gray-100"
            title="Terms & Conditions" subtitle="Read our user agreement" onClick={() => window.open('/terms', '_blank')} 
          />
          <SettingsItem 
            icon={Shield} iconColor="text-green-600" iconBg="bg-green-50"
            title="Privacy Policy" subtitle="How we handle your data" onClick={() => window.open('/privacy', '_blank')} 
            isLast
          />
        </SectionWrapper>

        {/* 7. Danger Zone / Logout */}
        <div className="pt-4">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 h-14 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-2xl transition-colors border border-red-100 shadow-sm"
          >
            <LogOut size={20} />
            Log Out Securely
          </button>
          <p className="text-center text-xs text-gray-400 mt-4">GoYatri App Version 2.1.0 (Production)</p>
        </div>

      </div>
    </div>
  );
}
