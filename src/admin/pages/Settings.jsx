import { useState, useEffect, useRef } from "react";
import AdminLayout from "../components/AdminLayout";
import { 
  User, Settings as SettingsIcon, CreditCard, Save, 
  Loader2, Mail, Phone, Shield, Percent, IndianRupee, Camera 
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { getPlatformSettings, updatePlatformSettings, updateAdminProfile } from "../services/adminService";
import { uploadToCloudinary } from "../../services/cloudinaryService";
import toast from "react-hot-toast";

export default function AdminSettings() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const toastId = toast.loading("Uploading image...");

    try {
      const url = await uploadToCloudinary(file);
      await updateAdminProfile(user.uid, { photoURL: url });
      setUser({ ...user, photoURL: url });
      toast.success("Profile picture updated", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload image", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  // Profile State
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Settings State
  const [settings, setSettings] = useState({
    busServiceFee: 40,
    trainServiceFee: 40,
    flightServiceFee: 300,
    gstRate: 0,
  });

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    try {
      setLoading(true);
      const [platformData] = await Promise.all([
        getPlatformSettings(),
      ]);
      
      if (platformData) setSettings(platformData);
      
      setProfile({
        name: user?.name || user?.displayName || "",
        email: user?.email || "",
        phone: user?.phone || "",
      });
    } catch (err) {
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminProfile(user.uid, {
        name: profile.name,
        phone: profile.phone,
      });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleSettingsUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePlatformSettings({
        busServiceFee: Number(settings.busServiceFee),
        trainServiceFee: Number(settings.trainServiceFee),
        flightServiceFee: Number(settings.flightServiceFee),
        gstRate: Number(settings.gstRate),
      });
      toast.success("Platform charges updated");
    } catch (err) {
      toast.error("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <h2 className="text-2xl font-black text-gray-900">Account & Platform Settings</h2>
        <p className="text-gray-500 mt-1">Manage your profile and global booking configurations</p>
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-2xl w-fit mb-8">
        <button 
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === "profile" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <User size={18} />
          Admin Profile
        </button>
        <button 
          onClick={() => setActiveTab("charges")}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all ${
            activeTab === "charges" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <CreditCard size={18} />
          Booking Charges
        </button>
      </div>

      <div className="max-w-4xl">
        {activeTab === "profile" ? (
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-6 mb-8">
              <div className="relative group">
                <div className="w-20 h-20 rounded-3xl bg-primary/10 text-primary flex items-center justify-center font-black text-2xl uppercase overflow-hidden border-2 border-gray-100 shadow-inner">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Admin" className="w-full h-full object-cover" />
                  ) : (
                    profile.name?.charAt(0) || "A"
                  )}
                  {isUploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Loader2 size={24} className="text-white animate-spin" />
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-xl shadow-md border border-gray-100 flex items-center justify-center text-gray-500 hover:text-primary transition-all active:scale-90 disabled:opacity-50"
                >
                  <Camera size={14} />
                </button>
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900">Personal Information</h3>
                <p className="text-sm text-gray-500">Update your administrative account details</p>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary" size={18} />
                    <input 
                      type="text" 
                      value={profile.name} 
                      onChange={(e) => setProfile({...profile, name: e.target.value})}
                      className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:bg-white outline-none font-bold text-gray-900 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 opacity-60">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Email (Primary)</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      disabled
                      type="email" 
                      value={profile.email} 
                      className="w-full h-12 pl-12 pr-4 bg-gray-100 border border-gray-100 rounded-xl font-bold text-gray-900 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary" size={18} />
                    <input 
                      type="tel" 
                      value={profile.phone} 
                      onChange={(e) => setProfile({...profile, phone: e.target.value})}
                      className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-gray-100 rounded-xl focus:border-primary focus:bg-white outline-none font-bold text-gray-900 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Admin Role</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                      disabled
                      type="text" 
                      value="Super Administrator" 
                      className="w-full h-12 pl-12 pr-4 bg-gray-100 border border-gray-100 rounded-xl font-bold text-gray-900 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  disabled={saving}
                  className="px-8 py-3.5 bg-gray-900 text-white font-black uppercase tracking-widest rounded-xl hover:bg-primary transition-all flex items-center gap-2 shadow-xl shadow-gray-200"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-3xl bg-secondary/10 text-secondary flex items-center justify-center">
                <SettingsIcon size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black text-gray-900">Platform Convenience Fees</h3>
                <p className="text-sm text-gray-500">Set global service charges for different categories</p>
              </div>
            </div>

            <form onSubmit={handleSettingsUpdate} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-6 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                      <IndianRupee size={16} />
                    </div>
                    <h4 className="font-black text-gray-900 text-sm uppercase">Bus Bookings</h4>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Convenience Fee per Booking (₹)</label>
                    <input 
                      type="number" 
                      value={settings.busServiceFee} 
                      onChange={(e) => setSettings({...settings, busServiceFee: e.target.value})}
                      className="w-full h-12 px-4 bg-white border border-gray-100 rounded-xl focus:border-primary outline-none font-black text-gray-900 transition-all text-lg"
                    />
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                      <IndianRupee size={16} />
                    </div>
                    <h4 className="font-black text-gray-900 text-sm uppercase">Train Bookings</h4>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Convenience Fee per PNR (₹)</label>
                    <input 
                      type="number" 
                      value={settings.trainServiceFee} 
                      onChange={(e) => setSettings({...settings, trainServiceFee: e.target.value})}
                      className="w-full h-12 px-4 bg-white border border-gray-100 rounded-xl focus:border-primary outline-none font-black text-gray-900 transition-all text-lg"
                    />
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                      <IndianRupee size={16} />
                    </div>
                    <h4 className="font-black text-gray-900 text-sm uppercase">Flight Bookings</h4>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Convenience Fee (₹)</label>
                    <input 
                      type="number" 
                      value={settings.flightServiceFee} 
                      onChange={(e) => setSettings({...settings, flightServiceFee: e.target.value})}
                      className="w-full h-12 px-4 bg-white border border-gray-100 rounded-xl focus:border-primary outline-none font-black text-gray-900 transition-all text-lg"
                    />
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl space-y-4 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
                      <Percent size={16} />
                    </div>
                    <h4 className="font-black text-gray-900 text-sm uppercase">Taxation</h4>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">GST / VAT Rate (%)</label>
                    <input 
                      type="number" 
                      value={settings.gstRate} 
                      onChange={(e) => setSettings({...settings, gstRate: e.target.value})}
                      className="w-full h-12 px-4 bg-white border border-gray-100 rounded-xl focus:border-primary outline-none font-black text-gray-900 transition-all text-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button 
                  disabled={saving}
                  className="px-8 py-3.5 bg-gray-900 text-white font-black uppercase tracking-widest rounded-xl hover:bg-primary transition-all flex items-center gap-2 shadow-xl shadow-gray-200"
                >
                  {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                  Update Platform Charges
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
