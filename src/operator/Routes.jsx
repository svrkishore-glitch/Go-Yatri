import { useEffect, useState } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorRoutes, createRoute, updateRoute, deleteRoute, createRoutesBulk } from "../services/operatorService";
import { Loader2, Plus, Trash2, X, MapPin, ArrowRight, Edit2, Upload } from "lucide-react";
import BulkUploadModal from "./components/BulkUploadModal";
import toast from "react-hot-toast";

export default function Routes() {
  const { user } = useAuthStore();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    from: "",
    to: "",
    totalDistance: "",
    stops: []
  });

  const routeTemplate = {
    headers: ["name", "from", "to", "totalDistance", "stops"],
    example: ["Western Express", "Mumbai", "Goa", "590", "Lonavala:100;Satara:250;Kolhapur:380"]
  };

  useEffect(() => {
    if (user?.uid) loadRoutes();
  }, [user]);

  async function loadRoutes() {
    try {
      const data = await getOperatorRoutes(user.uid);
      setRoutes(data);
    } catch (error) {
      toast.error("Failed to load routes");
    } finally {
      setLoading(false);
    }
  }

  async function handleBulkUpload(data) {
    // Process stops from CSV string "City:Dist;City:Dist" to Array of {city, distanceFromStart}
    const processed = data.map(item => {
      const stopsStr = item.stops || "";
      const stopsArray = stopsStr ? String(stopsStr).split(";").map(s => {
        const [city, dist] = s.split(":");
        return { city: city.trim(), distanceFromStart: Number(dist) || 0 };
      }) : [];
      
      return {
        ...item,
        totalDistance: Number(item.totalDistance) || 0,
        stops: stopsArray
      };
    });

    const newRoutes = await createRoutesBulk(user.uid, processed);
    setRoutes(prev => [...newRoutes, ...prev]);
  }

  function openCreate() {
    setEditingRoute(null);
    setFormData({ name: "", from: "", to: "", totalDistance: "", stops: [] });
    setErrors({});
    setIsModalOpen(true);
  }

  function openEdit(route) {
    setEditingRoute(route);
    setFormData({
      name: route.name || "",
      from: route.from,
      to: route.to,
      totalDistance: route.totalDistance || (route.stops?.length > 0 ? route.stops[route.stops.length - 1].distanceFromStart : "") || "",
      stops: route.stops?.map(s => ({ city: s.city, distance: s.distanceFromStart })) || []
    });
    setErrors({});
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.from.trim() || !formData.to.trim()) {
      return toast.error("Route name, From and To locations are required");
    }

    const stopsArray = formData.stops
      .filter(stop => stop.city.trim() && stop.distance !== "")
      .map(stop => ({
        city: stop.city.trim(),
        distanceFromStart: Number(stop.distance) || 0
      }));

    // Validate distances are increasing
    let prevDistance = 0;
    for (const stop of stopsArray) {
      if (stop.distanceFromStart <= prevDistance) {
        return toast.error(`Stop "${stop.city}" distance must be greater than previous stop (${prevDistance}km)`);
      }
      prevDistance = stop.distanceFromStart;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        from: formData.from.trim(),
        to: formData.to.trim(),
        totalDistance: Number(formData.totalDistance) || 0,
        stops: stopsArray
      };

      if (editingRoute) {
        await updateRoute(editingRoute.id, payload);
        setRoutes(routes.map(r => r.id === editingRoute.id ? { ...r, ...payload } : r));
        toast.success("Route updated");
      } else {
        const newRoute = await createRoute(user.uid, payload);
        setRoutes([newRoute, ...routes]);
        toast.success("Route created");
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error(editingRoute ? "Failed to update route" : "Failed to create route");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this route? Existing trips linked to it will remain.")) return;
    try {
      await deleteRoute(id);
      setRoutes(routes.filter(r => r.id !== id));
      toast.success("Route deleted");
    } catch (error) {
      toast.error("Failed to delete route");
    }
  }

  function addStop() {
    setFormData({
      ...formData,
      stops: [...formData.stops, { city: "", distance: "" }]
    });
    setErrors({});
  }

  function removeStop(index) {
    const updatedStops = formData.stops.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      stops: updatedStops
    });
    const newErrors = { ...errors };
    delete newErrors[`stop_${index}`];
    // Re-validate remaining stops
    let prevDistance = 0;
    updatedStops.forEach((stop, i) => {
      const stopDist = Number(stop.distance) || 0;
      if (stopDist <= prevDistance) {
        newErrors[`stop_${i}`] = `Distance must be greater than ${prevDistance}km`;
      } else {
        delete newErrors[`stop_${i}`];
      }
      prevDistance = stopDist;
    });
    setErrors(newErrors);
  }

  function updateStop(index, field, value) {
    const updatedStops = formData.stops.map((stop, i) =>
      i === index ? { ...stop, [field]: value } : stop
    );
    setFormData({ ...formData, stops: updatedStops });

    // Validate distances
    const newErrors = { ...errors };
    if (field === 'distance') {
      const numValue = Number(value);
      let prevDistance = 0;
      for (let i = 0; i < updatedStops.length; i++) {
        const stopDist = Number(updatedStops[i].distance) || 0;
        if (i === index && stopDist <= prevDistance) {
          newErrors[`stop_${index}`] = `Distance must be greater than ${prevDistance}km`;
        } else if (i > index && stopDist <= prevDistance) {
          newErrors[`stop_${i}`] = `Distance must be greater than ${prevDistance}km`;
        } else {
          delete newErrors[`stop_${i}`];
        }
        prevDistance = stopDist;
      }
    }
    setErrors(newErrors);
  }

  return (
    <OperatorLayout>
      <div className="flex flex-col justify-between gap-4 mb-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Route Management</h2>
          <p className="mt-1 text-gray-500">Define the paths your buses travel on</p>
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
            <Plus size={18} /> Add Route
          </button>
        </div>
      </div>

      <BulkUploadModal 
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onUpload={handleBulkUpload}
        type="routes"
        templateData={routeTemplate}
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="flex justify-center py-12 col-span-full">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : routes.length > 0 ? (
          routes.map(route => (
            <div key={route.id} className="relative p-6 transition-all bg-white border border-gray-100 shadow-sm rounded-2xl group hover:border-primary/30">
              {/* Actions */}
              <div className="absolute flex gap-1 transition-all opacity-0 top-4 right-4 group-hover:opacity-100">
                <button
                  onClick={() => openEdit(route)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(route.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {/* Route visual */}
              <div className="flex items-center gap-3 mb-5">
                <div className="flex flex-col items-center gap-1">
                  <div className="w-3 h-3 border-2 rounded-full border-primary" />
                  <div className="w-0.5 h-8 bg-gradient-to-b from-primary to-gray-300" />
                  <div className="w-3 h-3 rounded-full bg-primary" />
                </div>
                <div>
                  <p className="text-lg font-black leading-none text-gray-900">{route.from}</p>
                  <div className="my-2 flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                    <ArrowRight size={10} /> {route.stops?.length > 0 ? `${route.stops.length} stop${route.stops.length > 1 ? "s" : ""}` : "Direct"}
                  </div>
                  <p className="text-lg font-black leading-none text-gray-900">{route.to}</p>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="font-bold text-gray-900">{route.name}</h4>
              </div>

              {route.stops?.length > 0 && (
                <div className="p-3 mb-4 border border-gray-100 bg-gray-50 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Via</div>
                  <p className="text-sm font-medium leading-relaxed text-gray-700">
                    {route.stops.map(s => `${s.city} (${s.distanceFromStart}km)`).join(" • ")}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="p-3 border border-gray-100 bg-gray-50 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Segments</div>
                  <div className="font-black text-gray-900">{route.stops?.length > 0 ? route.stops.length + 1 : 1}</div>
                </div>
                <div className="p-3 border border-gray-100 bg-gray-50 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Distance</div>
                  <div className="font-black text-gray-900">{route.totalDistance ? `${route.totalDistance}km` : "N/A"}</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm font-bold text-gray-500">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-primary" />
                  {route.totalDistance ? `${route.totalDistance} km` : "Distance N/A"}
                </span>
                <span className="font-mono text-xs text-gray-400">{route.id.substring(0, 6).toUpperCase()}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center bg-white border border-gray-200 border-dashed col-span-full rounded-2xl">
            <MapPin size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="mb-1 text-lg font-bold text-gray-900">No Routes Found</h3>
            <p className="mb-4 text-gray-500">Create your first route to start scheduling trips.</p>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              <Plus size={16} /> Add First Route
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={() => setIsModalOpen(false)}>
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between flex-shrink-0 px-8 py-4 border-b border-gray-100">
              <h3 className="text-xl font-black text-gray-900">
                {editingRoute ? "Edit Route" : "Create New Route"}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 rounded-full hover:text-gray-900 bg-gray-50 hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Route Name</label>
                <input
                  required type="text" value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 font-medium border border-gray-200 outline-none bg-gray-50 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="Mumbai to Pune Express"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Origin (From)</label>
                  <input
                    required type="text" value={formData.from}
                    onChange={e => setFormData({ ...formData, from: e.target.value })}
                    className="w-full px-4 py-3 font-medium border border-gray-200 outline-none bg-gray-50 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="Mumbai"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Destination (To)</label>
                  <input
                    required type="text" value={formData.to}
                    onChange={e => setFormData({ ...formData, to: e.target.value })}
                    className="w-full px-4 py-3 font-medium border border-gray-200 outline-none bg-gray-50 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="Pune"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-3 text-xs font-bold tracking-wider text-gray-500 uppercase">Route Stops</label>
                <p className="mb-3 text-xs text-gray-400">Add intermediate stops with increasing distances from origin</p>
                <div className="space-y-3">
                  {/* From Stop */}
                  <div className="flex items-center gap-3 p-3 border border-gray-200 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-full bg-primary">
                      1
                    </div>
                    <div className="flex-1">
                      <input
                        required
                        type="text"
                        value={formData.from}
                        onChange={e => setFormData({ ...formData, from: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-medium bg-white border border-gray-200 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        placeholder="Origin city"
                      />
                    </div>
                    <div className="w-20">
                      <input
                        type="number"
                        min="0"
                        value="0"
                        disabled
                        className="w-full px-3 py-2 text-sm font-medium text-gray-500 bg-gray-100 border border-gray-200 rounded-lg cursor-not-allowed"
                      />
                    </div>
                    <div className="w-8"></div>
                  </div>

                  {/* Dynamic Stops */}
                  {formData.stops.map((stop, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 transition-all duration-200 bg-white border border-gray-200 rounded-xl hover:border-primary/30 animate-in fade-in slide-in-from-bottom-2">
                      <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-gray-700 bg-gray-200 rounded-full">
                        {index + 2}
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={stop.city}
                          onChange={e => updateStop(index, 'city', e.target.value)}
                          className="w-full px-3 py-2 text-sm font-medium transition-all border border-gray-200 rounded-lg outline-none bg-gray-50 focus:border-primary focus:ring-2 focus:ring-primary/10"
                          placeholder="Stop city"
                        />
                      </div>
                      <div className="w-20">
                        <input
                          type="number"
                          min="1"
                          required
                          value={stop.distance}
                          onChange={e => updateStop(index, 'distance', e.target.value)}
                          className={`w-full px-3 py-2 bg-gray-50 border rounded-lg focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm transition-all ${
                            errors[`stop_${index}`] ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                          }`}
                          placeholder="km"
                        />
                        {errors[`stop_${index}`] && (
                          <p className="mt-1 text-xs text-red-500">{errors[`stop_${index}`]}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeStop(index)}
                        className="flex items-center justify-center w-8 h-8 text-red-500 transition-colors rounded-lg hover:bg-red-50 hover:scale-110 active:scale-95"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  {/* To Stop */}
                  <div className="flex items-center gap-3 p-3 border border-gray-200 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-full bg-primary">
                      {formData.stops.length + 2}
                    </div>
                    <div className="flex-1">
                      <input
                        required
                        type="text"
                        value={formData.to}
                        onChange={e => setFormData({ ...formData, to: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-medium bg-white border border-gray-200 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        placeholder="Destination city"
                      />
                    </div>
                    <div className="w-20">
                      <input
                        required
                        type="number"
                        min="1"
                        value={formData.totalDistance}
                        onChange={e => setFormData({ ...formData, totalDistance: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-medium bg-white border border-gray-200 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                        placeholder="km"
                      />
                    </div>
                    <div className="w-8"></div>
                  </div>
                </div>

                {/* Add Stop Button */}
                <button
                  type="button"
                  onClick={addStop}
                  className="flex items-center justify-center w-full gap-2 px-4 py-3 mt-4 font-bold transition-all duration-200 border-2 border-dashed bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 text-primary rounded-xl border-primary/30 hover:border-primary/50 active:scale-95 hover:shadow-lg hover:shadow-primary/10"
                >
                  <Plus size={18} className="transition-transform group-hover:scale-110" />
                  Add Stop
                </button>
              </div>

              {/* Route Preview */}
              <div>
                <label className="block mb-3 text-xs font-bold tracking-wider text-gray-500 uppercase">Route Preview</label>
                <p className="mb-3 text-xs text-gray-400">Review the route segments before saving</p>

                {/* Generate route preview */}
                {(() => {
                  if (!formData.from.trim() || !formData.to.trim()) {
                    return (
                      <div className="p-8 text-center border border-gray-200 bg-gray-50 rounded-xl">
                        <MapPin size={24} className="mx-auto mb-2 text-gray-400" />
                        <p className="text-sm text-gray-500">Enter origin and destination cities to preview the route</p>
                      </div>
                    );
                  }

                  const allStops = [
                    { city: formData.from.trim(), distance: 0 },
                    ...formData.stops.filter(s => s.city.trim()).map(s => ({ city: s.city.trim(), distance: Number(s.distance) || 0 })),
                    { city: formData.to.trim(), distance: formData.totalDistance || 0 }
                  ];

                  const segments = [];
                  for (let i = 0; i < allStops.length - 1; i++) {
                    segments.push({
                      from: allStops[i].city,
                      to: allStops[i + 1].city,
                      distance: Math.max(0, allStops[i + 1].distance - allStops[i].distance)
                    });
                  }

                  return (
                    <div className="overflow-hidden bg-white border border-gray-200 rounded-xl">
                      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <div className="text-sm font-bold text-gray-900">Route Segments</div>
                        <div className="mt-1 text-xs text-gray-500">
                          {segments.length} segment{segments.length !== 1 ? 's' : ''} • Total distance: {segments.reduce((sum, seg) => sum + seg.distance, 0)}km
                        </div>
                      </div>
                      <div className="p-6 space-y-3">
                        {segments.map((segment, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 text-xs font-bold text-white rounded-full bg-primary">
                                {index + 1}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">{segment.from}</span>
                                <ArrowRight size={14} className="text-gray-400" />
                                <span className="font-medium text-gray-900">{segment.to}</span>
                              </div>
                            </div>
                            <div className="text-sm font-medium text-gray-600">
                              {segment.distance}km
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 mt-2 border-t border-gray-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-3 text-sm font-bold text-gray-500 transition-colors hover:text-gray-900">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-primary hover:bg-primary-dark rounded-xl disabled:opacity-60">
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : (editingRoute ? "Update Route" : "Save Route")}
                </button>
              </div>
            </form>
            </div>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}
