import { useEffect, useState, useRef } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorProfile, updateOperatorProfile } from "../services/operatorService";
import { Loader2, Building2, Phone, Mail, MapPin, FileText, Save, Edit2, CheckCircle2, Camera } from "lucide-react";
import { uploadToCloudinary } from "../services/cloudinaryService";
import toast from "react-hot-toast";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-4 border-b border-gray-100 last:border-0">
      <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={16} className="text-gray-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
        <p className="font-semibold text-gray-900 break-words">{value || <span className="text-gray-400 italic font-normal">Not set</span>}</p>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{label}</label>
      {children}
    </div>
  );
}

const inputClass = "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none font-medium transition-all";

export default function OperatorProfile({ pageTitle = "Operator Profile", pageDescription = "Manage your company information and contact details" }) {
  const { user, setUser } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const toastId = toast.loading("Uploading logo...");

    try {
      const url = await uploadToCloudinary(file);
      await updateOperatorProfile(user.uid, { photoURL: url });
      setProfile(prev => ({ ...prev, photoURL: url }));
      if (user) setUser({ ...user, photoURL: url });
      toast.success("Logo updated successfully", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload image", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const [form, setForm] = useState({
    companyName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    gstNumber: "",
    website: "",
    description: ""
  });

  useEffect(() => {
    if (user?.uid) loadProfile();
  }, [user]);

  async function loadProfile() {
    try {
      const data = await getOperatorProfile(user.uid);
      setProfile(data);
      setForm({
        companyName: data.companyName || "",
        phone: data.phone || "",   // from operatorProfiles only — user object has no phone
        address: data.address || "",
        city: data.city || "",
        state: data.state || "",
        pincode: data.pincode || "",
        gstNumber: data.gstNumber || "",
        website: data.website || "",
        description: data.description || ""
      });
    } catch (err) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.companyName.trim()) return toast.error("Company name is required");

    setSaving(true);
    try {
      await updateOperatorProfile(user.uid, {
        ...form,
        companyName: form.companyName.trim()
      });
      setProfile(prev => ({ ...prev, ...form }));
      setEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  function cancelEdit() {
    setForm({
      companyName: profile?.companyName || "",
      phone: profile?.phone || "",
      address: profile?.address || "",
      city: profile?.city || "",
      state: profile?.state || "",
      pincode: profile?.pincode || "",
      gstNumber: profile?.gstNumber || "",
      website: profile?.website || "",
      description: profile?.description || ""
    });
    setEditing(false);
  }

  if (loading) {
    return (
      <OperatorLayout>
        <div className="flex justify-center items-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </OperatorLayout>
    );
  }

  // Avatar initials — safely handle company name, display name, or email
  const rawName = profile?.companyName || profile?.name || "";
  const initials = rawName
    ? rawName.split(" ").map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase()
    : (user?.email?.[0] || "O").toUpperCase();

  return (
    <OperatorLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900">{pageTitle}</h2>
          <p className="text-gray-500 mt-1">{pageDescription}</p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            <Edit2 size={16} /> Edit Profile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Identity Card */}
        <div className="lg:col-span-1 space-y-4">
          {/* Avatar Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="relative w-24 h-24 mx-auto mb-4 group">
              <div className="w-full h-full rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-primary/25 overflow-hidden">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  initials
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
            <h3 className="text-xl font-black text-gray-900">
              {profile?.companyName || "Company Name Not Set"}
            </h3>
            <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 text-xs font-bold rounded-full">
              <CheckCircle2 size={12} /> Active Operator
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h4 className="font-bold text-gray-900 mb-4">Account Info</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Operator ID</span>
                <span className="font-mono font-bold text-gray-700 text-xs">{user?.uid?.substring(0, 12)}…</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Role</span>
                <span className="font-bold text-primary capitalize">{user?.role || "Operator"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="font-bold text-green-600">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Details / Edit Form */}
        <div className="lg:col-span-2">
          {editing ? (
            <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
              <h4 className="font-bold text-gray-900 text-lg pb-3 border-b border-gray-100">Edit Business Details</h4>

              <FormField label="Company Name *">
                <input
                  required type="text" value={form.companyName}
                  onChange={e => setForm({ ...form, companyName: e.target.value })}
                  className={inputClass} placeholder="GoYatri Transport Pvt. Ltd."
                />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Phone Number">
                  <input
                    type="tel" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className={inputClass} placeholder="+91 9876543210"
                  />
                </FormField>
                <FormField label="Website">
                  <input
                    type="url" value={form.website}
                    onChange={e => setForm({ ...form, website: e.target.value })}
                    className={inputClass} placeholder="https://yoursite.com"
                  />
                </FormField>
              </div>

              <FormField label="Street Address">
                <input
                  type="text" value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  className={inputClass} placeholder="123, MG Road"
                />
              </FormField>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <FormField label="City">
                    <input
                      type="text" value={form.city}
                      onChange={e => setForm({ ...form, city: e.target.value })}
                      className={inputClass} placeholder="Pune"
                    />
                  </FormField>
                </div>
                <div className="col-span-1">
                  <FormField label="State">
                    <input
                      type="text" value={form.state}
                      onChange={e => setForm({ ...form, state: e.target.value })}
                      className={inputClass} placeholder="Maharashtra"
                    />
                  </FormField>
                </div>
                <div className="col-span-1">
                  <FormField label="Pincode">
                    <input
                      type="text" maxLength="6" value={form.pincode}
                      onChange={e => setForm({ ...form, pincode: e.target.value.replace(/\D/, "") })}
                      className={inputClass} placeholder="411001"
                    />
                  </FormField>
                </div>
              </div>

              <FormField label="GST Number (Optional)">
                <input
                  type="text" value={form.gstNumber}
                  onChange={e => setForm({ ...form, gstNumber: e.target.value.toUpperCase() })}
                  className={`${inputClass} font-mono tracking-wider`}
                  placeholder="22AAAAA0000A1Z5" maxLength="15"
                />
              </FormField>

              <FormField label="About / Description">
                <textarea
                  rows={3} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className={`${inputClass} resize-none`}
                  placeholder="Brief description of your transport business..."
                />
              </FormField>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                <button type="button" onClick={cancelEdit} className="px-5 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-60">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h4 className="font-bold text-gray-900 text-lg pb-3 border-b border-gray-100 mb-2">Business Details</h4>
              <InfoRow icon={Building2} label="Company Name" value={profile?.companyName} />
              <InfoRow icon={Phone} label="Phone" value={profile?.phone} />
              <InfoRow icon={Mail} label="Email" value={profile?.email || user?.email} />
              <InfoRow
                icon={MapPin}
                label="Address"
                value={[profile?.address, profile?.city, profile?.state, profile?.pincode].filter(Boolean).join(", ")}
              />
              <InfoRow icon={FileText} label="GST Number" value={profile?.gstNumber} />
              {profile?.website && (
                <InfoRow icon={FileText} label="Website" value={profile.website} />
              )}
              {profile?.description && (
                <InfoRow icon={FileText} label="About" value={profile.description} />
              )}
            </div>
          )}
        </div>
      </div>
    </OperatorLayout>
  );
}
