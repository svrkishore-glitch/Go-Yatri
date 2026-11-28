import { useEffect, useState } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorBuses, createBus, updateBus, deleteBus, createBusesBulk } from "../services/operatorService";
import { Loader2, Plus, Trash2, X, Bus as BusIcon, Edit2, Upload } from "lucide-react";
import BulkUploadModal from "./components/BulkUploadModal";
import toast from "react-hot-toast";

export default function Buses() {
  const { user } = useAuthStore();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const emptyForm = { busName: "", busType: "AC Seater", totalSeats: 40, layoutType: "2x2", amenities: "" };
  const [formData, setFormData] = useState(emptyForm);

  const busTemplate = {
    headers: ["busName", "busType", "totalSeats", "layoutType", "amenities"],
    example: ["Volvo B11R", "AC Sleeper", "30", "2x1", "WiFi;Water;Blanket"]
  };

  useEffect(() => {
    if (user?.uid) loadBuses();
  }, [user]);

  async function loadBuses() {
    try {
      const data = await getOperatorBuses(user.uid);
      setBuses(data);
    } catch (error) {
      toast.error("Failed to load buses");
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkUpload(data) {
    const newBuses = await createBusesBulk(user.uid, data);
    setBuses(prev => [...newBuses, ...prev]);
  }

  function openCreate() {
    setEditingBus(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  }

  function openEdit(bus) {
    setEditingBus(bus);
    setFormData({
      busName: bus.busName,
      busType: bus.busType,
      totalSeats: bus.totalSeats,
      layoutType: bus.layoutType,
      amenities: bus.amenities?.join(", ") || ""
    });
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.busName.trim()) return toast.error("Bus name is required");
    if (Number(formData.totalSeats) < 10) return toast.error("Minimum 10 seats required");

    setSubmitting(true);
    try {
      const amenitiesArray = formData.amenities.split(",").map(s => s.trim()).filter(Boolean);
      const payload = {
        busName: formData.busName.trim(),
        busType: formData.busType,
        totalSeats: Number(formData.totalSeats),
        layoutType: formData.layoutType,
        amenities: amenitiesArray
      };

      if (editingBus) {
        await updateBus(editingBus.id, payload);
        setBuses(buses.map(b => b.id === editingBus.id ? { ...b, ...payload } : b));
        toast.success("Bus updated");
      } else {
        const newBus = await createBus(user.uid, payload);
        setBuses([newBus, ...buses]);
        toast.success("Bus added to fleet");
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error(editingBus ? "Failed to update bus" : "Failed to add bus");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this bus?")) return;
    try {
      await deleteBus(id);
      setBuses(buses.filter(b => b.id !== id));
      toast.success("Bus deleted");
    } catch (error) {
      toast.error("Failed to delete bus");
    }
  }

  return (
    <OperatorLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Fleet Management</h2>
          <p className="text-gray-500 mt-1">Manage your buses and layouts</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsBulkModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-600 hover:text-gray-900 font-bold rounded-xl transition-all"
          >
            <Upload size={18} /> Bulk Upload
          </button>
          <button 
            onClick={openCreate}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            <Plus size={18} /> Add Bus
          </button>
        </div>
      </div>

      <BulkUploadModal 
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onUpload={handleBulkUpload}
        type="buses"
        templateData={busTemplate}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex justify-center py-12"><Loader2 size={32} className="text-primary animate-spin" /></div>
        ) : buses.length > 0 ? (
          buses.map(bus => (
            <div key={bus.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative group hover:border-primary/30 transition-all">
              <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                <button onClick={() => openEdit(bus)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Edit2 size={15} />
                </button>
                <button onClick={() => handleDelete(bus.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <BusIcon size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg leading-tight">{bus.busName}</h3>
                  <p className="text-xs font-bold text-primary mt-1">{bus.busType}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Seats</div>
                  <div className="font-black text-gray-900">{bus.totalSeats}</div>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Layout</div>
                  <div className="font-black text-gray-900">{bus.layoutType}</div>
                </div>
              </div>

              {bus.amenities?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-2">
                    {bus.amenities.map((amenity, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-wider rounded-md">
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-dashed border-gray-200">
            <BusIcon size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">No Buses Found</h3>
            <p className="text-gray-500">Add your first bus to your fleet to start scheduling.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900">{editingBus ? "Edit Bus" : "Add New Bus"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 p-2 rounded-full"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Bus Name / Plate</label>
                <input required type="text" value={formData.busName} onChange={e => setFormData({...formData, busName: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 outline-none font-medium" placeholder="Volvo B11R (MH 12 AB 1234)" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Bus Type</label>
                  <select value={formData.busType} onChange={e => setFormData({...formData, busType: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 outline-none font-medium">
                    <option value="AC Seater">AC Seater</option>
                    <option value="Non-AC Seater">Non-AC Seater</option>
                    <option value="AC Sleeper">AC Sleeper</option>
                    <option value="Non-AC Sleeper">Non-AC Sleeper</option>
                    <option value="Volvo Multi-Axle">Volvo Multi-Axle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Total Seats</label>
                  <input required type="number" min="10" max="60" value={formData.totalSeats} onChange={e => setFormData({...formData, totalSeats: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 outline-none font-medium" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Layout Type</label>
                <select value={formData.layoutType} onChange={e => setFormData({...formData, layoutType: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 outline-none font-medium">
                  <option value="2x2">2x2 (Standard Seater)</option>
                  <option value="2x1">2x1 (Sleeper/Seater)</option>
                  <option value="1x1">1x1 (Premium Sleeper)</option>
                  <option value="3x2">3x2 (Basic Seater)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Amenities (Comma separated)</label>
                <input type="text" value={formData.amenities} onChange={e => setFormData({...formData, amenities: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:ring-4 outline-none font-medium" placeholder="WiFi, Water Bottle, Blanket" />
              </div>

              <div className="pt-4 mt-2 border-t border-gray-100 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-3 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="px-6 py-3 bg-primary hover:bg-primary-dark text-white text-sm font-bold rounded-xl flex items-center gap-2">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : (editingBus ? "Update Bus" : "Save Bus")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}
