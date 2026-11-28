import { Camera, CheckCircle2, Phone, Mail, User, Edit2, Loader2 } from "lucide-react";
import { useState, useRef } from "react";
import { uploadToCloudinary } from "../../services/cloudinaryService";
import { updateUserProfile } from "../../services/authService";
import { useAuthStore } from "../../store/authStore";
import toast from "react-hot-toast";

export default function ProfileHeader({ user, displayName, displayInitial, onEditClick }) {
  const { setUser } = useAuthStore();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Uploading image...");

    try {
      const url = await uploadToCloudinary(file);
      await updateUserProfile(user.uid, { photoURL: url });
      setUser({ ...user, photoURL: url });
      toast.success("Profile picture updated", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload image", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative bg-gradient-to-br from-secondary via-secondary-light to-secondary pt-12 pb-24 md:pb-12 px-4 md:px-8 overflow-hidden rounded-b-3xl md:rounded-2xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between relative z-10">
        
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-xl shadow-primary/30 border-4 border-white/10 overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-extrabold text-3xl md:text-4xl">
                  {displayInitial || <User size={40} />}
                </span>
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
              onChange={handleFileChange}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full border-2 border-gray-100 flex items-center justify-center shadow-md hover:bg-gray-50 transition-colors cursor-pointer group disabled:opacity-50"
            >
              <Camera size={14} className="text-gray-500 group-hover:text-primary transition-colors" />
            </button>
          </div>

          {/* User Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1.5">
              <h2 className="text-xl md:text-3xl font-extrabold text-white truncate tracking-tight">{displayName}</h2>
              <div className="flex items-center gap-1 px-2.5 py-0.5 bg-green-500/20 backdrop-blur-md rounded-full border border-green-500/30">
                <CheckCircle2 size={12} className="text-green-400" />
                <span className="text-[11px] font-bold text-green-100 uppercase tracking-wide">Verified</span>
              </div>
            </div>
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-5">
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <Phone size={14} className="text-gray-400 shrink-0" />
                <span className="truncate font-medium">{user?.phone || '+91 - Not provided'}</span>
              </div>
              <div className="hidden md:block w-1 h-1 rounded-full bg-gray-500" />
              <div className="flex items-center gap-2 text-sm text-gray-200">
                <Mail size={14} className="text-gray-400 shrink-0" />
                <span className="truncate font-medium">{user?.email || 'No email provided'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Edit Button */}
        <button
          onClick={onEditClick}
          className="hidden md:flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white rounded-xl font-semibold transition-all shadow-sm"
        >
          <Edit2 size={16} />
          Edit Profile
        </button>

      </div>
      
      {/* Background Decoration */}
      <div className="absolute right-[-5%] top-[-20%] opacity-[0.03] pointer-events-none">
        <User size={300} className="text-white" />
      </div>
    </div>
  );
}
