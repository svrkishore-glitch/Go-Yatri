import { useEffect, useState } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorTrips } from "../services/tripManagementService";
import { startTrip, updateTripStop, completeTrip } from "../services/tripManagementService";
import { Loader2, Play, Pause, CheckCircle2, Clock, MapPin, ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const STATUS_COLORS = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  running: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-green-50 text-green-700 border-green-200"
};

export default function OperatorTrips() {

  const { user } = useAuthStore();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (user?.uid) loadTrips();
  }, [user]);

  async function loadTrips() {
    try {
      const data = await getOperatorTrips(user.uid);
      setTrips(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load trips");
    } finally {
      setLoading(false);
    }
  }

  async function handleStartTrip(tripId) {
    setUpdatingId(tripId);
    try {
      await startTrip(tripId);
      setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: "running" } : t));
      toast.success("Trip started!");
    } catch (error) {
      toast.error("Failed to start trip");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleUpdateStop(tripId, newStopIndex) {
    setUpdatingId(tripId);
    try {
      await updateTripStop(tripId, newStopIndex);
      setTrips(prev => prev.map(t => t.id === tripId ? { ...t, currentStopIndex: newStopIndex } : t));
      toast.success("Stop updated!");
    } catch (error) {
      toast.error("Failed to update stop");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCompleteTrip(tripId) {
    setUpdatingId(tripId);
    try {
      await completeTrip(tripId);
      setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: "completed" } : t));
      toast.success("Trip completed!");
    } catch (error) {
      toast.error("Failed to complete trip");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <OperatorLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Multi-Stop Trips</h2>
          <p className="text-gray-500 mt-1">Manage real-time trip progression and stop updates</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/operator/bulk-import"
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all active:scale-95 text-sm"
          >
            <Plus size={16} /> Bulk Import
          </Link>
          <Link
            to="/operator/create-trip"
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95 text-sm"
          >
            <Plus size={16} /> Create Trip
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-200 rounded-3xl p-12 text-center">
          <MapPin size={48} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-lg font-bold text-gray-900">No Trips Yet</h3>
          <p className="text-gray-500 mt-1">Create your first multi-stop trip</p>
          <Link
            to="/operator/create-trip"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20"
          >
            <Plus size={16} /> Create First Trip
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {trips.map(trip => {
            const isExpanded = expandedId === trip.id;
            const firstStop = trip.stops[0];
            const lastStop = trip.stops[trip.stops.length - 1];
            const currentStop = trip.stops[trip.currentStopIndex] || firstStop;

            return (
              <div
                key={trip.id}
                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all"
              >
                {/* Header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : trip.id)}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-black text-gray-900">
                        {firstStop.city} <ArrowRight size={16} className="inline text-gray-400 mx-1" /> {lastStop.city}
                      </h3>
                      <span
                        className={`px-3 py-1 text-xs font-bold uppercase rounded-full border ${STATUS_COLORS[trip.status]}`}
                      >
                        {trip.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock size={14} /> {trip.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {trip.busDetails.busName}
                      </span>
                      {trip.status === "running" && (
                        <span className="flex items-center gap-1 text-primary font-bold">
                          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                          At {currentStop.city}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-gray-400 text-xl">
                    {isExpanded ? "−" : "+"}
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-gray-100 p-6 space-y-6 bg-gray-50">
                    {/* Trip Timeline */}
                    <div>
                      <h4 className="font-bold text-gray-900 mb-4">Journey Timeline</h4>
                      <div className="space-y-3">
                        {trip.stops.map((stop, idx) => {
                          const isCurrentStop = idx === trip.currentStopIndex;
                          const isCompleted = idx < trip.currentStopIndex;

                          return (
                            <div
                              key={idx}
                              className={`p-4 rounded-2xl border transition-all ${
                                isCurrentStop
                                  ? "bg-primary/10 border-primary"
                                  : isCompleted
                                  ? "bg-green-50 border-green-200"
                                  : "bg-white border-gray-200"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <p className={`font-black text-lg ${isCurrentStop ? "text-primary" : isCompleted ? "text-green-700" : "text-gray-900"}`}>
                                    {stop.city}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">Stop {stop.order} • {stop.distanceFromStart} km from start</p>
                                  <div className="flex gap-4 mt-2 text-sm font-medium text-gray-600">
                                    {stop.arrivalTime && (
                                      <span>Arrival: <span className="font-bold text-gray-900">{stop.arrivalTime}</span></span>
                                    )}
                                    {stop.departureTime && (
                                      <span>Depart: <span className="font-bold text-gray-900">{stop.departureTime}</span></span>
                                    )}
                                  </div>
                                </div>
                                {trip.status === "running" && !isCompleted && (
                                  <button
                                    onClick={() => handleUpdateStop(trip.id, stop.order)}
                                    disabled={updatingId === trip.id}
                                    className="px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-60"
                                  >
                                    {updatingId === trip.id ? "..." : "Reach Here"}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Segment Pricing */}
                    <div>
                      <h4 className="font-bold text-gray-900 mb-3">Segment Pricing</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {trip.segmentPricing.map((seg, idx) => (
                          <div key={idx} className="bg-white rounded-xl p-3 border border-gray-200">
                            <p className="text-sm font-bold text-gray-900">
                              {seg.from} → {seg.to}
                            </p>
                            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                              <span>{seg.distance} km</span>
                              <span className="font-black text-gray-900">₹{seg.price}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bus Info */}
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Bus Details</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                        <div>
                          <p className="text-gray-500 font-medium">{trip.busDetails.busName}</p>
                          <p className="text-xs text-gray-400">{trip.busDetails.busType}</p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{trip.busDetails.totalSeats}</p>
                          <p className="text-xs text-gray-400">Seats</p>
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{trip.busDetails.layoutType}</p>
                          <p className="text-xs text-gray-400">Layout</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                      {trip.status === "scheduled" && (
                        <button
                          onClick={() => handleStartTrip(trip.id)}
                          disabled={updatingId === trip.id}
                          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-60 text-sm"
                        >
                          <Play size={14} /> Start Trip
                        </button>
                      )}
                      {trip.status === "running" && (
                        <button
                          onClick={() => handleCompleteTrip(trip.id)}
                          disabled={updatingId === trip.id}
                          className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors disabled:opacity-60 text-sm"
                        >
                          <CheckCircle2 size={14} /> Complete Trip
                        </button>
                      )}
                      {trip.status === "completed" && (
                        <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl text-sm">
                          <CheckCircle2 size={14} /> Completed
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </OperatorLayout>
  );
}
