import { useState } from "react";
import { 
  Users, UserPlus, Edit2, Trash2, ShieldCheck, 
  User, CheckCircle2, X
} from "lucide-react";
import toast from "react-hot-toast";
import EmptyState from "../components/common/EmptyState";
import { useSavedPassengers } from "../hooks/useSavedPassengers";

import FormField from "../components/profile/FormField";
import InputField from "../components/profile/InputField";

export default function SavedPassengers() {
  const { passengers, addPassenger, updatePassenger, deletePassenger } = useSavedPassengers();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({ name: "", age: "", gender: "" });
  const [errors, setErrors] = useState({});

  const handleOpenAdd = () => {
    setFormData({ name: "", age: "", gender: "" });
    setErrors({});
    setEditingId(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (p) => {
    setFormData({ name: p.name, age: p.age, gender: p.gender });
    setErrors({});
    setEditingId(p.id);
    setIsFormOpen(true);
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim() || formData.name.length < 3) newErrors.name = "Enter full name (min 3 chars)";
    if (!formData.age || isNaN(formData.age) || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) newErrors.age = "Enter a valid age (1-120)";
    if (!formData.gender) newErrors.gender = "Select a gender";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingId) {
      updatePassenger(editingId, formData);
    } else {
      addPassenger(formData);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name}?`)) {
      deletePassenger(id);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* 1. HEADER */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm md:shadow-none">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-5 md:py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">Saved Passengers</h1>
            <p className="text-sm text-gray-500 mt-0.5">Manage details for faster bookings</p>
          </div>
          {!isFormOpen && passengers.length > 0 && (
            <button 
              onClick={handleOpenAdd}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-primary/25"
            >
              <UserPlus size={16} /> Add New
            </button>
          )}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-8 pb-32 md:pb-12">
        
        {/* TRUST BANNER */}
        {!isFormOpen && (
          <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-100 rounded-xl mb-6">
            <ShieldCheck size={18} className="text-green-600 shrink-0" />
            <p className="text-xs font-bold text-green-700">Your passenger data is stored securely and auto-filled during checkout.</p>
          </div>
        )}

        {isFormOpen ? (
          /* FORM VIEW */
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-gray-900">
                {editingId ? "Edit Passenger" : "Add New Passenger"}
              </h2>
              <button onClick={() => setIsFormOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 md:p-8 space-y-6">
              <FormField label="Full Name" required error={errors.name}>
                <InputField 
                  icon={User}
                  placeholder="As per Government ID" 
                  value={formData.name} 
                  onChange={e => {
                    setFormData({...formData, name: e.target.value});
                    if(errors.name) setErrors({...errors, name: null});
                  }}
                  error={errors.name}
                />
              </FormField>

              <div className="grid grid-cols-2 gap-6">
                <FormField label="Age" required error={errors.age}>
                  <InputField 
                    type="number"
                    placeholder="e.g. 28" 
                    value={formData.age} 
                    onChange={e => {
                      setFormData({...formData, age: e.target.value});
                      if(errors.age) setErrors({...errors, age: null});
                    }}
                    error={errors.age}
                  />
                </FormField>
                
                <FormField label="Gender" required error={errors.gender}>
                  <div className="relative">
                    <select 
                      value={formData.gender} 
                      onChange={e => {
                        setFormData({...formData, gender: e.target.value});
                        if(errors.gender) setErrors({...errors, gender: null});
                      }} 
                      className={`w-full h-12 text-sm font-medium border rounded-xl px-4 focus:outline-none focus:ring-2 transition-all cursor-pointer appearance-none ${
                        errors.gender 
                          ? "bg-red-50 border-red-300 focus:border-red-500 focus:ring-red-500/20 text-gray-900" 
                          : "bg-gray-50/50 border-gray-200 focus:bg-white focus:border-primary focus:ring-primary/20 hover:border-gray-300 text-gray-900"
                      }`}
                    >
                      <option value="" disabled>Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </div>
                </FormField>
              </div>

              <div className="pt-6 flex flex-col-reverse sm:flex-row gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsFormOpen(false)}
                  className="w-full sm:w-1/3 px-6 py-3.5 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="w-full sm:w-2/3 px-6 py-3.5 text-sm font-bold text-white bg-primary hover:bg-primary-dark rounded-xl shadow-md shadow-primary/25 transition-all"
                >
                  {editingId ? "Update Passenger" : "Save Passenger"}
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* LIST VIEW */
          <>
            {passengers.length === 0 ? (
              <EmptyState 
                icon={Users} 
                title="No passengers saved" 
                message="Save family and friends' details here to autofill them instantly during booking." 
              />
            ) : (
              <div className="space-y-4">
                {passengers.map((p) => (
                  <div key={p.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-lg font-bold text-primary">{p.name.charAt(0).toUpperCase()}</span>
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-gray-900 leading-none mb-1.5">{p.name}</h3>
                        <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                          <span>{p.gender}</span>
                          <span className="w-1 h-1 rounded-full bg-gray-300" />
                          <span>{p.age} yrs</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenEdit(p)}
                        className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(p.id, p.name)}
                        className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* MOBILE FLOATING ADD BUTTON */}
      {!isFormOpen && (
        <div className="fixed bottom-24 right-4 sm:hidden z-30">
          <button 
            onClick={handleOpenAdd}
            className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-xl shadow-primary/30"
          >
            <UserPlus size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
