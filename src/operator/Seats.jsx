import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import OperatorLayout from "../layouts/OperatorLayout";
import { getTripSeats } from "../services/operatorService";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { Loader2, ArrowLeft, Bus as BusIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";

// Dynamic seat grid based on bus layout type
function SeatGrid({ seats, layoutType }) {
  const configs = {
    "2x2": { left: 2, right: 2 },
    "2x1": { left: 2, right: 1 },
    "1x1": { left: 1, right: 1 },
    "3x2": { left: 3, right: 2 },
  };
  const config = configs[layoutType] || configs["2x2"];
  const seatsPerRow = config.left + config.right;

  const rows = [];
  for (let i = 0; i < seats.length; i += seatsPerRow) {
    rows.push(seats.slice(i, i + seatsPerRow));
  }

  function getSeatStyle(status) {
    const base = "w-11 h-11 rounded-lg border-2 flex items-center justify-center text-[10px] font-black transition-all select-none ";
    if (status === "booked")    return base + "bg-primary/10 border-primary text-primary";
    if (status === "locked")    return base + "bg-red-50 border-red-300 text-red-400 opacity-75 cursor-not-allowed";
    return base + "bg-white border-gray-300 text-gray-500";
  }

  return (
    <div className="space-y-2.5">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="flex items-center gap-2 justify-center">
          <div className="flex gap-2">
            {row.slice(0, config.left).map(seat => (
              <div key={seat.id} className={getSeatStyle(seat.status)} title={`${seat.seatNumber} · ₹${seat.price} · ${seat.status}`}>
                {seat.seatNumber.replace("S", "")}
              </div>
            ))}
          </div>
          <div className="w-8 text-center text-[9px] font-bold text-gray-300 uppercase tracking-widest">
            {rowIdx === 0 ? "AISLE" : ""}
          </div>
          <div className="flex gap-2">
            {row.slice(config.left).map(seat => (
              <div key={seat.id} className={getSeatStyle(seat.status)} title={`${seat.seatNumber} · ₹${seat.price} · ${seat.status}`}>
                {seat.seatNumber.replace("S", "")}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Seats() {
  const [searchParams] = useSearchParams();
  const tripId = searchParams.get("tripId");
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [seats, setSeats] = useState([]);
  const [tripDetails, setTripDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tripId) {
      navigate("/operator/trips");
      return;
    }
    if (user?.uid) loadData();
  }, [user, tripId]);

  async function loadData() {
    try {
      // Fix: use a single getDoc instead of fetching ALL operator trips
      const [seatsData, tripSnap] = await Promise.all([
        getTripSeats(tripId),
        getDoc(doc(db, "tripInstances", tripId))
      ]);
      setSeats(seatsData);
      if (tripSnap.exists()) {
        setTripDetails({ id: tripSnap.id, ...tripSnap.data() });
      }
    } catch (error) {
      toast.error("Failed to load seat inventory");
    } finally {
      setLoading(false);
    }
  }

  const availableCount = seats.filter(s => s.status === "available").length;
  const bookedCount    = seats.filter(s => s.status === "booked").length;
  const lockedCount    = seats.filter(s => s.status === "locked").length;
  const occupancy      = seats.length > 0 ? Math.round((bookedCount / seats.length) * 100) : 0;
  const layoutType     = tripDetails?.layoutType || "2x2";

  return (
    <OperatorLayout>
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/operator/trips")}
          className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 mb-5 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Trips
        </button>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Seat Inventory</h2>
            {tripDetails && (
              <p className="text-gray-500 mt-1 font-medium">
                {tripDetails.from} → {tripDetails.to}
                &nbsp;·&nbsp; {tripDetails.date} @ {tripDetails.departureTime}
                {tripDetails.busName && (
                  <span className="ml-2 text-primary font-bold">
                    · {tripDetails.busName} ({tripDetails.layoutType})
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Occupancy card */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm min-w-[220px]">
            <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
              <span>Occupancy</span>
              <span className="text-gray-900">{occupancy}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-primary to-orange-400 transition-all"
                style={{ width: `${occupancy}%` }}
              />
            </div>
            <div className="flex gap-4 text-xs font-bold">
              <span className="text-gray-500">✦ {availableCount} Free</span>
              <span className="text-primary">✦ {bookedCount} Booked</span>
              <span className="text-red-500">✦ {lockedCount} Locked</span>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      ) : seats.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-16 text-center">
          <BusIcon size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">No Seats Found</h3>
          <p className="text-gray-500">Seats are auto-generated when a trip is created.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          {/* Legend */}
          <div className="flex flex-wrap gap-6 justify-center mb-8 text-sm font-bold">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg border-2 bg-white border-gray-300" />
              <span className="text-gray-600">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg border-2 bg-primary/10 border-primary" />
              <span className="text-primary">Booked</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg border-2 bg-red-50 border-red-300" />
              <span className="text-red-500">Locked</span>
            </div>
          </div>

          {/* Bus shell */}
          <div className="max-w-lg mx-auto">
            <div className="relative border-4 border-gray-200 rounded-[3rem] px-6 pt-16 pb-12 bg-gray-50/30">
              <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                <BusIcon size={14} /> Front
              </div>
              <div className="absolute top-5 right-8 w-8 h-8 border-[3px] border-gray-300 rounded-full opacity-40" />
              <SeatGrid seats={seats} layoutType={layoutType} />
            </div>
            <p className="text-center text-gray-400 text-[10px] font-bold mt-6 uppercase tracking-widest">
              ← Rear &nbsp;·&nbsp; {seats.length} seats total
            </p>
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}
