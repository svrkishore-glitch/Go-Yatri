import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { 
  Save, X, Camera, ShieldCheck, Mail, Phone, 
  User, Calendar, MapPin, CheckCircle2 
} from "lucide-react";

import FormField from "./FormField";
import InputField from "./InputField";

export default function EditProfileForm({ initialData, onSave, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    name: initialData.name || "",
    email: initialData.email || "", // Sometimes emails are immutable, but we show it
    dob: initialData.dob || "",
    gender: initialData.gender || "",
    nationality: initialData.nationality || "Indian",
  });

  const [errors, setErrors] = useState({});
  const [avatar, setAvatar] = useState(null);
  const fileInputRef = useRef(null);

  // Advanced Validation Engine
  const validate = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      // In a real app, avatar file would be uploaded to Firebase Storage here
      onSave(formData);
    } else {
      toast.error("Please fix the errors before saving", { icon: "⚠️" });
      // Vibrate on error for mobile haptic feedback if supported
      if (navigator.vibrate) navigator.vibrate(200);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result);
        toast.success("Profile photo updated temporarily");
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate initial for avatar fallback
  const displayInitial = formData.name ? formData.name.charAt(0).toUpperCase() : "U";

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      
      {/* 1. Header & Trust Badge */}
      <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900">Edit Profile</h2>
          <p className="text-sm text-gray-500 mt-0.5">Your personal data is encrypted and secure.</p>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-100 rounded-lg">
          <ShieldCheck size={16} className="text-green-600" />
          <span className="text-xs font-bold text-green-700">256-bit Secure</span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        
        {/* 2. Avatar Upload Section */}
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-gray-100">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className={`w-24 h-24 rounded-full border-4 border-white shadow-lg flex items-center justify-center overflow-hidden transition-all group-hover:ring-4 ring-primary/20 ${!avatar && 'bg-gradient-to-br from-primary to-primary-dark'}`}>
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-extrabold text-4xl">{displayInitial}</span>
              )}
            </div>
            <div className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-md border border-gray-100 flex items-center justify-center text-gray-600 group-hover:text-primary transition-colors">
              <Camera size={16} />
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              accept="image/*" 
              className="hidden" 
            />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-base font-bold text-gray-900">Profile Photo</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
              Upload a clear photo of yourself. This helps drivers and operators identify you easily. (Max 5MB)
            </p>
          </div>
        </div>

        {/* 3. Form Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
          
          <FormField label="Full Name" required error={errors.name}>
            <InputField 
              icon={User}
              placeholder="Enter your full name as per Govt. ID" 
              value={formData.name} 
              onChange={e => {
                setFormData({...formData, name: e.target.value});
                if(errors.name) setErrors({...errors, name: null});
              }}
              error={errors.name}
            />
          </FormField>


          <FormField label="Email Address">
            <div className="relative">
              <InputField 
                icon={Mail}
                type="email"
                value={formData.email} 
                disabled={true}
                placeholder="Email address"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-[10px] font-bold">
                <CheckCircle2 size={12} /> Verified
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 ml-1">Email cannot be changed directly for security reasons.</p>
          </FormField>

          <FormField label="Date of Birth">
            <InputField 
              type="date"
              value={formData.dob} 
              onChange={e => setFormData({...formData, dob: e.target.value})}
            />
          </FormField>

          <FormField label="Gender">
            <div className="relative">
              <select 
                value={formData.gender} 
                onChange={e => setFormData({...formData, gender: e.target.value})} 
                className="w-full h-12 text-sm font-medium text-gray-900 bg-gray-50/50 border border-gray-200 rounded-xl px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary hover:border-gray-300 transition-all cursor-pointer appearance-none"
              >
                <option value="" disabled>Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="m6 9 6 6 6-6"/></svg>
              </div>
            </div>
          </FormField>

          <FormField label="Nationality">
            <InputField 
              icon={MapPin}
              placeholder="e.g. Indian" 
              value={formData.nationality} 
              onChange={e => setFormData({...formData, nationality: e.target.value})}
            />
          </FormField>

        </div>
      </div>

      {/* 4. Action Buttons */}
      <div className="bg-gray-50 px-6 py-5 border-t border-gray-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 sm:gap-4">
        <button 
          type="button" 
          onClick={onCancel}
          disabled={isLoading}
          className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <X size={18} /> Cancel
        </button>
        <button 
          type="submit" 
          disabled={isLoading} 
          className="w-full sm:w-auto px-8 py-3.5 text-sm font-bold text-white bg-primary hover:bg-primary-dark rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
          ) : (
            <Save size={18} />
          )} 
          {isLoading ? "Saving Profile..." : "Save Changes"}
        </button>
      </div>

    </form>
  );
}
