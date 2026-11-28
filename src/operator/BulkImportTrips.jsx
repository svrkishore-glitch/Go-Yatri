import { useState, useEffect, useRef } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorBuses, getOperatorRoutes } from "../services/operatorService";
import { createTrip } from "../services/tripManagementService";
import { Upload, Download, FileText, AlertCircle, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

export default function BulkImportTrips() {
  const { user } = useAuthStore();
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user?.uid) loadData();
  }, [user]);

  async function loadData() {
    try {
      const [busData, routeData] = await Promise.all([
        getOperatorBuses(user.uid),
        getOperatorRoutes(user.uid)
      ]);
      setBuses(busData);
      setRoutes(routeData);
    } catch (error) {
      toast.error("Failed to load operator data");
    } finally {
      setLoading(false);
    }
  }

  const downloadMappings = () => {
    let content = "--- BUS IDs ---\n";
    buses.forEach(b => content += `${b.name} (${b.registrationNumber}): ${b.id}\n`);
    content += "\n--- ROUTE IDs ---\n";
    routes.forEach(r => content += `${r.from} to ${r.to}: ${r.id}\n`);

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "GoYatri_IDs_Mapping.txt";
    a.click();
  };

  const downloadTemplate = () => {
    const headers = "busId,routeId,date,departureTime,baseFare\n";
    const example = "bus_id_here,route_id_here,2026-12-01,08:00,500\n";
    const blob = new Blob([headers + example], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Trip_Import_Template.csv";
    a.click();
  };

  const estimateTimes = (route, departureTime) => {
    // Basic estimation assuming 50km/h average speed
    const [hours, minutes] = departureTime.split(':').map(Number);
    let currentMs = new Date(2000, 0, 1, hours, minutes).getTime();
    
    const stopsData = [
      { city: route.from, distanceFromStart: 0, arrivalTime: null, departureTime, order: 1 }
    ];

    let lastDistance = 0;
    route.stops.forEach((stop, idx) => {
      const distDiff = stop.distanceFromStart - lastDistance;
      const timeMs = (distDiff / 50) * 60 * 60 * 1000; // time = dist/speed
      currentMs += timeMs;
      
      const arrTime = new Date(currentMs).toTimeString().substring(0, 5);
      currentMs += 10 * 60 * 1000; // 10 min halt
      const depTime = new Date(currentMs).toTimeString().substring(0, 5);

      stopsData.push({
        city: stop.city,
        distanceFromStart: stop.distanceFromStart,
        arrivalTime: arrTime,
        departureTime: depTime,
        order: idx + 2
      });
      lastDistance = stop.distanceFromStart;
    });

    // Final destination
    const finalDist = route.totalDistance - lastDistance;
    currentMs += (finalDist / 50) * 60 * 60 * 1000;
    const finalArrTime = new Date(currentMs).toTimeString().substring(0, 5);
    
    stopsData.push({
      city: route.to,
      distanceFromStart: route.totalDistance,
      arrivalTime: finalArrTime,
      departureTime: null,
      order: route.stops.length + 2
    });

    return stopsData;
  };

  const generateSegments = (stopsData, baseFare, routeDistance) => {
    const segments = [];
    const farePerKm = baseFare / (routeDistance || 1);

    for (let i = 0; i < stopsData.length - 1; i++) {
      const dist = stopsData[i + 1].distanceFromStart - stopsData[i].distanceFromStart;
      segments.push({
        fromOrder: stopsData[i].order,
        toOrder: stopsData[i + 1].order,
        from: stopsData[i].city,
        to: stopsData[i + 1].city,
        distance: dist,
        price: Math.max(50, Math.round(dist * farePerKm)), // min 50rs
      });
    }
    return segments;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l);
      if (lines.length < 2) {
        toast.error("File is empty or invalid format");
        return;
      }

      const headers = lines[0].split(',');
      const tripsToCreate = [];
      const validationErrors = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < 4) continue;

        const row = {
          busId: values[0]?.trim(),
          routeId: values[1]?.trim(),
          date: values[2]?.trim(),
          departureTime: values[3]?.trim(),
          baseFare: Number(values[4]?.trim() || 500)
        };

        let isValid = true;
        const bus = buses.find(b => b.id === row.busId);
        const route = routes.find(r => r.id === row.routeId);

        if (!bus) { validationErrors.push(`Row ${i}: Invalid Bus ID`); isValid = false; }
        if (!route) { validationErrors.push(`Row ${i}: Invalid Route ID`); isValid = false; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date)) { validationErrors.push(`Row ${i}: Invalid date format (YYYY-MM-DD)`); isValid = false; }
        if (!/^\d{2}:\d{2}$/.test(row.departureTime)) { validationErrors.push(`Row ${i}: Invalid time format (HH:MM)`); isValid = false; }

        if (isValid) {
          const stops = estimateTimes(route, row.departureTime);
          const segmentPricing = generateSegments(stops, row.baseFare, route.totalDistance);
          
          tripsToCreate.push({
            busId: row.busId,
            routeId: row.routeId,
            date: row.date,
            stops,
            segmentPricing,
            operatorId: user.uid,
            createdAt: new Date().toISOString()
          });
        }
      }

      setErrors(validationErrors);
      if (validationErrors.length === 0 && tripsToCreate.length > 0) {
        setParsedData(tripsToCreate);
      } else {
        setParsedData(null);
      }
    };
    reader.readAsText(file);
    e.target.value = null; // reset
  };

  const confirmImport = async () => {
    if (!parsedData || parsedData.length === 0) return;
    
    setIsProcessing(true);
    let successCount = 0;
    let failCount = 0;
    const processErrors = [];

    for (let i = 0; i < parsedData.length; i++) {
      try {
        await createTrip(user.uid, parsedData[i]);
        successCount++;
      } catch (err) {
        failCount++;
        processErrors.push(`Row ${i+1}: ${err.message}`);
      }
    }

    setIsProcessing(false);
    setParsedData(null);
    
    if (failCount === 0) {
      toast.success(`Successfully imported ${successCount} trips!`);
    } else {
      setErrors(processErrors);
      toast.error(`Imported ${successCount} trips. ${failCount} failed.`);
    }
  };

  if (loading) return <OperatorLayout><div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={32} /></div></OperatorLayout>;

  return (
    <OperatorLayout>
      <div className="mb-8">
        <h2 className="text-2xl font-black text-gray-900">Bulk Import Trips</h2>
        <p className="text-gray-500 mt-1">Upload a CSV file to instantly schedule dozens of trips.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm col-span-2">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
              <Upload className="text-primary" size={24} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-2">Upload CSV File</h3>
              <p className="text-sm text-gray-500 mb-4">
                File must contain busId, routeId, date (YYYY-MM-DD), departureTime (HH:MM), and baseFare.
              </p>
              
              <input 
                type="file" 
                accept=".csv"
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-2.5 bg-gray-900 hover:bg-black text-white font-bold rounded-xl transition-colors shadow-md"
              >
                Select File
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Resources</h3>
          <div className="space-y-3">
            <button 
              onClick={downloadTemplate}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-colors text-sm text-left"
            >
              <FileText size={18} className="text-primary" />
              Download Template CSV
            </button>
            <button 
              onClick={downloadMappings}
              className="w-full flex items-center gap-3 px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-colors text-sm text-left"
            >
              <Download size={18} className="text-secondary" />
              Download Bus & Route IDs
            </button>
          </div>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-50 p-6 rounded-2xl border border-red-100 mb-8">
          <div className="flex items-center gap-2 text-red-700 font-bold mb-3">
            <AlertCircle size={20} />
            <h3>Validation Errors ({errors.length})</h3>
          </div>
          <ul className="list-disc pl-5 space-y-1 text-sm text-red-600">
            {errors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      {parsedData && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Ready to Import</h3>
              <p className="text-sm text-gray-500">{parsedData.length} valid trips found in CSV.</p>
            </div>
            <button
              onClick={confirmImport}
              disabled={isProcessing}
              className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
            >
              {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
              {isProcessing ? "Importing..." : "Confirm & Create Trips"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 rounded-l-lg">Date & Time</th>
                  <th className="px-4 py-3">Bus</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3 rounded-r-lg">Base Fare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {parsedData.slice(0, 10).map((trip, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {trip.date} • {trip.stops[0].departureTime}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {buses.find(b => b.id === trip.busId)?.name || trip.busId}
                    </td>
                    <td className="px-4 py-3 text-gray-600 flex items-center gap-2">
                      {routes.find(r => r.id === trip.routeId)?.from}
                      <ArrowRight size={12} className="text-gray-300" />
                      {routes.find(r => r.id === trip.routeId)?.to}
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-bold">
                      ₹{trip.segmentPricing.reduce((sum, s) => sum + s.price, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {parsedData.length > 10 && (
              <div className="text-center py-3 text-sm text-gray-500 font-medium">
                + {parsedData.length - 10} more trips...
              </div>
            )}
          </div>
        </div>
      )}
    </OperatorLayout>
  );
}
