import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { getAllOffers, createOffer, updateOffer, deleteOffer } from "../services/adminService";
import { 
  Loader2, Plus, Edit2, Trash2, X, Tag, Calendar, 
  Percent, IndianRupee, Search, Filter
} from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = ["All", "Bus", "Train", "Flight"];

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Form State
  const [formData, setFormData] = useState({
    title: "",
    code: "",
    description: "",
    discount: "",
    type: "percentage", 
    category: "All",
    minAmount: 0,
    validity: "",
    isActive: true,
    terms: ""
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadOffers();
  }, []);

  async function loadOffers() {
    try {
      setLoading(true);
      const data = await getAllOffers();
      setOffers(data);
    } catch (error) {
      toast.error("Failed to load offers");
    } finally {
      setLoading(false);
    }
  }

  const filteredOffers = offers.filter(o => 
    (o.title || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
    (o.code || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  function handleOpenModal(offer = null) {
    if (offer) {
      setEditingOffer(offer);
      setFormData({
        title: offer.title || "",
        code: offer.code || "",
        description: offer.description || offer.desc || "",
        discount: offer.discount || "",
        type: offer.type || "percentage",
        category: offer.category || "All",
        minAmount: offer.minAmount || 0,
        validity: offer.validity || offer.valid || "",
        isActive: offer.isActive !== undefined ? offer.isActive : true,
        terms: offer.terms || ""
      });
    } else {
      setEditingOffer(null);
      setFormData({ 
        title: "", code: "", description: "", discount: "", 
        type: "percentage", category: "All", minAmount: 0, 
        validity: "", isActive: true, terms: ""
      });
    }
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.title || !formData.code || !formData.discount) {
      return toast.error("Please fill all required fields");
    }

    setSubmitting(true);
    try {
      const dataToSave = {
        ...formData,
        discount: Number(formData.discount),
        minAmount: Number(formData.minAmount),
        code: formData.code.toUpperCase().trim(),
        updatedAt: new Date().toISOString()
      };

      if (editingOffer) {
        await updateOffer(editingOffer.id, dataToSave);
        setOffers(offers.map(o => o.id === editingOffer.id ? { ...o, ...dataToSave } : o));
        toast.success("Offer updated successfully");
      } else {
        const newOffer = await createOffer(dataToSave);
        setOffers([newOffer, ...offers]);
        toast.success("Offer created successfully");
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error("Failed to save offer");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this offer?")) return;
    try {
      await deleteOffer(id);
      setOffers(offers.filter(o => o.id !== id));
      toast.success("Offer deleted");
    } catch (error) {
      toast.error("Failed to delete offer");
    }
  }

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Promotional Offers</h2>
          <p className="text-sm text-gray-500 mt-1">Manage discount codes and marketing campaigns</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 md:px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-sm hover:bg-primary-dark transition-all"
        >
          <Plus size={18} /> <span className="hidden sm:inline">Add New Offer</span><span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px] flex flex-col mx-2">
        {/* Search/Filter Bar */}
        <div className="px-6 py-4 border-b border-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:flex-1 sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter size={16} className="text-gray-400" />
            <select className="text-sm font-bold text-gray-600 outline-none bg-transparent flex-1 sm:flex-none">
              {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex justify-center items-center">
            <Loader2 size={24} className="text-primary animate-spin" />
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[600px]">
              <thead className="bg-gray-50/50 text-[11px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-50">
                <tr>
                  <th className="px-6 py-4">Title & Code</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Value</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOffers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{offer.title}</span>
                        <span className="text-xs font-mono text-primary font-bold">{offer.code}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-medium">{offer.category || "All"}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      {offer.type === "percentage" ? `${offer.discount}%` : `₹${offer.discount}`}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        offer.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400"
                      }`}>
                        {offer.isActive ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleOpenModal(offer)} className="p-2 text-gray-400 hover:text-primary transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(offer.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
             <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300 mb-4">
                <Tag size={32} />
             </div>
             <h3 className="text-lg font-bold text-gray-900 mb-1">No offers found</h3>
             <p className="text-sm text-gray-500 mb-6 max-w-[200px]">Create your first campaign to start attracting users.</p>
             <button 
                onClick={() => handleOpenModal()}
                className="px-6 py-2 bg-primary text-white font-bold rounded-lg shadow-sm hover:bg-primary-dark transition-all"
             >
                Add First Offer
             </button>
          </div>
        )}
      </div>

      {/* RESPONSIVE & SCROLLABLE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md h-full sm:h-auto sm:max-h-[90vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
              <h3 className="font-bold text-gray-900 text-lg">{editingOffer ? "Edit Offer" : "Add New Offer"}</h3>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all"
              >
                <X size={24} />
              </button>
            </div>
            
            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto p-6 scrollbar-hide">
              <form onSubmit={handleSubmit} id="offer-form" className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Offer Title</label>
                    <input 
                      type="text" required
                      value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-bold text-sm transition-all"
                      placeholder="e.g. Special Holiday Deal"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Promo Code</label>
                    <input 
                      type="text" required
                      value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-black text-sm tracking-[0.2em] text-primary transition-all"
                      placeholder="OFFER50"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Description</label>
                    <textarea 
                      rows="3"
                      value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-medium text-sm resize-none transition-all"
                      placeholder="Describe the offer for your users..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Discount Value</label>
                      <input 
                        type="number" required
                        value={formData.discount} onChange={e => setFormData({...formData, discount: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-bold text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Type</label>
                      <select 
                        value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-bold text-sm"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="flat">Flat Amount (₹)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Category</label>
                      <select 
                        value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-bold text-sm"
                      >
                        {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Min. Amount</label>
                      <input 
                        type="number"
                        value={formData.minAmount} onChange={e => setFormData({...formData, minAmount: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-bold text-sm"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Campaign Status</label>
                    <div 
                      onClick={() => setFormData({...formData, isActive: !formData.isActive})}
                      className={`h-14 flex items-center justify-center rounded-xl cursor-pointer transition-all border-2 ${
                        formData.isActive ? "bg-primary border-primary text-white" : "bg-gray-50 border-gray-100 text-gray-400"
                      }`}
                    >
                       <span className="font-black text-xs uppercase tracking-widest">{formData.isActive ? "Active / Running" : "Paused / Draft"}</span>
                    </div>
                  </div>

                  <div className="pb-10 md:pb-0">
                    <label className="block text-[11px] font-black text-gray-400 uppercase tracking-wider mb-2 ml-1">Terms & Conditions</label>
                    <textarea 
                      rows="3"
                      value={formData.terms} onChange={e => setFormData({...formData, terms: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-primary focus:bg-white focus:outline-none font-medium text-xs text-gray-500 resize-none"
                      placeholder="One condition per line..."
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Modal Footer (Sticky) */}
            <div className="px-6 py-5 border-t border-gray-100 flex items-center gap-4 shrink-0 bg-gray-50">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)}
                className="hidden sm:block px-6 py-3 text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors"
              >
                Discard
              </button>
              <button 
                type="submit" 
                form="offer-form"
                disabled={submitting}
                className="flex-1 px-8 py-3.5 bg-primary text-white text-sm font-black rounded-[1.25rem] shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? <Loader2 className="animate-spin" size={20} /> : (editingOffer ? "Update Offer" : "Save Campaign")}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </AdminLayout>
  );
}
