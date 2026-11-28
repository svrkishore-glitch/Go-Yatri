import { useEffect, useState } from "react";
import OperatorLayout from "../layouts/OperatorLayout";
import { useAuthStore } from "../store/authStore";
import { getOperatorBuses, getOperatorRoutes } from "../services/operatorService";
import { createTrip } from "../services/tripManagementService";
import { Loader2, Plus, Calendar, Clock, MapPin, ArrowRight, CheckCircle, AlertCircle, IndianRupee } from "lucide-react";
import toast from "react-hot-toast";

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CreateTrip() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);

  const [formData, setFormData] = useState({
    // Step 1: Bus & Route Selection
    busId: "",
    routeId: "",

    // Step 2: Stop Timings
    stops: [],

    // Step 3: Pricing
    segmentPrices: [],

    // Step 4: Scheduling
    scheduleType: "once", // once, daily, weekly, special
    tripDate: "",
    weeklyDays: [],
    specialDates: [],
    startDate: "",
    endDate: ""
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user?.uid) loadData();
  }, [user]);

  // Load stops when route is selected
  useEffect(() => {
    if (formData.routeId && routes.length > 0) {
      const route = routes.find(r => r.id === formData.routeId);
      if (route) {
        setSelectedRoute(route);
        // Initialize stops with route data
        const stopsData = [
          { city: route.from, distanceFromStart: 0, arrivalTime: null, departureTime: "", order: 1 },
          ...route.stops.map((stop, index) => ({
            city: stop.city,
            distanceFromStart: stop.distanceFromStart,
            arrivalTime: "",
            departureTime: "",
            order: index + 2
          })),
          { city: route.to, distanceFromStart: route.totalDistance || 0, arrivalTime: "", departureTime: null, order: route.stops.length + 2 }
        ];
        setFormData(prev => ({ ...prev, stops: stopsData }));

        // Auto-generate pricing segments
        const segments = [];
        for (let i = 0; i < stopsData.length - 1; i++) {
          segments.push({
            fromOrder: stopsData[i].order,
            toOrder: stopsData[i + 1].order,
            from: stopsData[i].city,
            to: stopsData[i + 1].city,
            distance: stopsData[i + 1].distanceFromStart - stopsData[i].distanceFromStart,
            price: ""
          });
        }
        setFormData(prev => ({ ...prev, segmentPrices: segments }));
      }
    }
  }, [formData.routeId, routes]);

  async function loadData() {
    try {
      const [busData, routeData] = await Promise.all([
        getOperatorBuses(user.uid),
        getOperatorRoutes(user.uid)
      ]);
      setBuses(busData);
      setRoutes(routeData);
    } catch (error) {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  function updateStopTiming(index, field, value) {
    const updatedStops = formData.stops.map((stop, i) =>
      i === index ? { ...stop, [field]: value } : stop
    );
    setFormData({ ...formData, stops: updatedStops });

    // Clear errors for this field
    if (errors[`stop_${index}_${field}`]) {
      setErrors(prev => ({ ...prev, [`stop_${index}_${field}`]: null }));
    }
  }

  function updateSegmentPrice(index, price) {
    const updatedPrices = [...formData.segmentPrices];
    updatedPrices[index] = { ...updatedPrices[index], price };
    setFormData({ ...formData, segmentPrices: updatedPrices });

    // Clear errors for this field
    if (errors[`segment_${index}`]) {
      setErrors(prev => ({ ...prev, [`segment_${index}`]: null }));
    }
  }

  function handleDayToggle(day) {
    setFormData(prev => ({
      ...prev,
      weeklyDays: prev.weeklyDays.includes(day)
        ? prev.weeklyDays.filter(d => d !== day)
        : [...prev.weeklyDays, day]
    }));
  }

  function addSpecialDate() {
    setFormData(prev => ({
      ...prev,
      specialDates: [...prev.specialDates, ""]
    }));
  }

  function updateSpecialDate(index, date) {
    const updatedDates = [...formData.specialDates];
    updatedDates[index] = date;
    setFormData({ ...formData, specialDates: updatedDates });
  }

  function removeSpecialDate(index) {
    setFormData(prev => ({
      ...prev,
      specialDates: prev.specialDates.filter((_, i) => i !== index)
    }));
  }

  function validateStep(step) {
    const newErrors = {};

    if (step === 1) {
      if (!formData.busId) newErrors.busId = "Please select a bus";
      if (!formData.routeId) newErrors.routeId = "Please select a route";
    }

    if (step === 2) {
      formData.stops.forEach((stop, index) => {
        if (index === 0) {
          // Origin - only departure time required
          if (!stop.departureTime) {
            newErrors[`stop_${index}_departureTime`] = "Departure time required";
          }
        } else if (index === formData.stops.length - 1) {
          // Destination - only arrival time required
          if (!stop.arrivalTime) {
            newErrors[`stop_${index}_arrivalTime`] = "Arrival time required";
          }
        } else {
          // Intermediate stops - both times required
          if (!stop.arrivalTime) {
            newErrors[`stop_${index}_arrivalTime`] = "Arrival time required";
          }
          if (!stop.departureTime) {
            newErrors[`stop_${index}_departureTime`] = "Departure time required";
          }
        }
      });

      // Validate time sequence
      for (let i = 1; i < formData.stops.length; i++) {
        const prevDeparture = formData.stops[i - 1].departureTime;
        const currentArrival = formData.stops[i].arrivalTime;

        if (prevDeparture && currentArrival) {
          const prevTime = new Date(`2000-01-01T${prevDeparture}`);
          const currTime = new Date(`2000-01-01T${currentArrival}`);

          if (currTime <= prevTime) {
            newErrors[`stop_${i}_arrivalTime`] = "Arrival time must be after previous departure";
          }
        }
      }
    }

    if (step === 3) {
      formData.segmentPrices.forEach((segment, index) => {
        if (!segment.price || segment.price <= 0) {
          newErrors[`segment_${index}`] = "Valid price required";
        }
      });
    }

    if (step === 4) {
      if (formData.scheduleType === "once" && !formData.tripDate) {
        newErrors.tripDate = "Trip date required";
      }
      if (formData.scheduleType === "weekly" && formData.weeklyDays.length === 0) {
        newErrors.weeklyDays = "Select at least one day";
      }
      if (formData.scheduleType === "special" && formData.specialDates.length === 0) {
        newErrors.specialDates = "At least one special date required";
      }
      if (formData.scheduleType === "custom") {
        if (!formData.startDate) newErrors.startDate = "Start date required";
        if (!formData.endDate) newErrors.endDate = "End date required";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function nextStep() {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  }

  function prevStep() {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Validate all steps
    for (let step = 1; step <= 4; step++) {
      if (!validateStep(step)) {
        setCurrentStep(step);
        return;
      }
    }

    setSubmitting(true);
    try {
      const selectedBus = buses.find(b => b.id === formData.busId);
      const selectedRoute = routes.find(r => r.id === formData.routeId);

      // Generate trip dates based on schedule
      let tripDates = [];

      if (formData.scheduleType === "once") {
        tripDates = [formData.tripDate];
      } else if (formData.scheduleType === "daily") {
        const start = new Date(formData.startDate || new Date());
        const end = new Date(formData.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          tripDates.push(d.toISOString().split('T')[0]);
        }
      } else if (formData.scheduleType === "weekly") {
        const start = new Date(formData.startDate || new Date());
        const end = new Date(formData.endDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000));

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dayName = WEEK_DAYS[d.getDay()];
          if (formData.weeklyDays.includes(dayName)) {
            tripDates.push(d.toISOString().split('T')[0]);
          }
        }
      } else if (formData.scheduleType === "special") {
        tripDates = formData.specialDates.filter(date => date);
      }

      // Create trips for each date
      const tripPromises = tripDates.map(date => {
        const segmentPricing = formData.segmentPrices.map((segment, index) => ({
          fromOrder: segment.fromOrder ?? formData.stops[index]?.order ?? index + 1,
          toOrder: segment.toOrder ?? formData.stops[index + 1]?.order ?? index + 2,
          from: segment.from,
          to: segment.to,
          distance: Number(segment.distance) || 0,
          price: Number(segment.price) || 0,
          duration: "",
        }));

        const tripData = {
          busId: formData.busId,
          routeId: formData.routeId,
          date,
          stops: formData.stops,
          segmentPricing,
          scheduleType: formData.scheduleType,
          operatorId: user.uid,
          createdAt: new Date().toISOString()
        };

        return createTrip(user.uid, tripData);
      });

      await Promise.all(tripPromises);

      toast.success(`${tripDates.length} trip(s) created successfully`);

      // Reset form
      setFormData({
        busId: "",
        routeId: "",
        stops: [],
        segmentPrices: [],
        scheduleType: "once",
        tripDate: "",
        weeklyDays: [],
        specialDates: [],
        startDate: "",
        endDate: ""
      });
      setSelectedRoute(null);
      setCurrentStep(1);
      setErrors({});

    } catch (error) {
      console.error("Trip creation error:", error);
      toast.error("Failed to create trip(s)");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <OperatorLayout>
        <div className="flex justify-center py-20">
          <Loader2 size={32} className="text-primary animate-spin" />
        </div>
      </OperatorLayout>
    );
  }

  const steps = [
    { id: 1, title: "Bus & Route", description: "Select bus and route" },
    { id: 2, title: "Stop Timings", description: "Set arrival/departure times" },
    { id: 3, title: "Pricing", description: "Configure segment prices" },
    { id: 4, title: "Schedule", description: "Set trip schedule" }
  ];

  return (
    <OperatorLayout>
      <div className="flex flex-col justify-between gap-4 mb-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Create Trip</h2>
          <p className="mt-1 text-gray-500">Build comprehensive multi-stop trips with dynamic pricing</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                currentStep > step.id
                  ? 'bg-primary border-primary text-white'
                  : currentStep === step.id
                  ? 'border-primary text-primary'
                  : 'border-gray-300 text-gray-400'
              }`}>
                {currentStep > step.id ? (
                  <CheckCircle size={20} />
                ) : (
                  <span className="font-bold">{step.id}</span>
                )}
              </div>
              <div className="hidden ml-3 sm:block">
                <div className={`font-bold ${currentStep >= step.id ? 'text-gray-900' : 'text-gray-400'}`}>
                  {step.title}
                </div>
                <div className="text-xs text-gray-500">{step.description}</div>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-16 h-0.5 mx-4 ${
                  currentStep > step.id ? 'bg-primary' : 'bg-gray-300'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto">
        {/* Step 1: Bus & Route Selection */}
        {currentStep === 1 && (
          <div className="p-8 bg-white border border-gray-100 shadow-sm rounded-3xl">
            <div className="mb-6">
              <h3 className="mb-2 text-xl font-black text-gray-900">Select Bus & Route</h3>
              <p className="text-gray-600">Choose the bus and route for your trip</p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                  Bus <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.busId}
                  onChange={e => setFormData({ ...formData, busId: e.target.value })}
                  className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-4 focus:ring-primary/10 outline-none font-medium ${
                    errors.busId ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                  }`}
                  required
                >
                  <option value="">Choose a bus...</option>
                  {buses.map(bus => (
                    <option key={bus.id} value={bus.id}>
                      {bus.name} ({bus.registrationNumber}) - {bus.totalSeats} seats
                    </option>
                  ))}
                </select>
                {errors.busId && <p className="mt-1 text-xs text-red-500">{errors.busId}</p>}
              </div>

              <div>
                <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                  Route <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.routeId}
                  onChange={e => setFormData({ ...formData, routeId: e.target.value })}
                  className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-4 focus:ring-primary/10 outline-none font-medium ${
                    errors.routeId ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                  }`}
                  required
                >
                  <option value="">Choose a route...</option>
                  {routes.map(route => (
                    <option key={route.id} value={route.id}>
                      {route.name} - {route.from} → {route.to} ({route.totalDistance || 0}km)
                    </option>
                  ))}
                </select>
                {errors.routeId && <p className="mt-1 text-xs text-red-500">{errors.routeId}</p>}
              </div>
            </div>

            {selectedRoute && (
              <div className="p-4 mt-6 bg-gray-50 rounded-xl">
                <h4 className="mb-2 font-bold text-gray-900">Route Preview</h4>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin size={16} className="text-primary" />
                  <span>{selectedRoute.from}</span>
                  {selectedRoute.stops?.map((stop, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <ArrowRight size={12} className="text-gray-400" />
                      <span>{stop.city} ({stop.distanceFromStart}km)</span>
                    </div>
                  ))}
                  <ArrowRight size={12} className="text-gray-400" />
                  <span>{selectedRoute.to} ({selectedRoute.totalDistance || 0}km)</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Stop Timings */}
        {currentStep === 2 && (
          <div className="p-8 bg-white border border-gray-100 shadow-sm rounded-3xl">
            <div className="mb-6">
              <h3 className="mb-2 text-xl font-black text-gray-900">Stop Timings</h3>
              <p className="text-gray-600">Set arrival and departure times for each stop</p>
            </div>

            <div className="space-y-4">
              {formData.stops.map((stop, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
                  <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-full bg-primary">
                    {stop.order}
                  </div>

                  <div className="flex-1">
                    <div className="font-bold text-gray-900">{stop.city}</div>
                    <div className="text-xs text-gray-500">{stop.distanceFromStart}km from origin</div>
                  </div>

                  <div className="flex gap-3">
                    {index !== 0 && (
                      <div>
                        <label className="block mb-1 text-xs font-bold tracking-wider text-gray-500 uppercase">
                          Arrival <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="time"
                          value={stop.arrivalTime || ""}
                          onChange={e => updateStopTiming(index, 'arrivalTime', e.target.value)}
                          className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm ${
                            errors[`stop_${index}_arrivalTime`] ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                          }`}
                          required={index !== 0}
                        />
                        {errors[`stop_${index}_arrivalTime`] && (
                          <p className="mt-1 text-xs text-red-500">{errors[`stop_${index}_arrivalTime`]}</p>
                        )}
                      </div>
                    )}

                    {index !== formData.stops.length - 1 && (
                      <div>
                        <label className="block mb-1 text-xs font-bold tracking-wider text-gray-500 uppercase">
                          Departure <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="time"
                          value={stop.departureTime || ""}
                          onChange={e => updateStopTiming(index, 'departureTime', e.target.value)}
                          className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm ${
                            errors[`stop_${index}_departureTime`] ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                          }`}
                          required={index !== formData.stops.length - 1}
                        />
                        {errors[`stop_${index}_departureTime`] && (
                          <p className="mt-1 text-xs text-red-500">{errors[`stop_${index}_departureTime`]}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Pricing */}
        {currentStep === 3 && (
          <div className="p-8 bg-white border border-gray-100 shadow-sm rounded-3xl">
            <div className="mb-6">
              <h3 className="mb-2 text-xl font-black text-gray-900">Segment Pricing</h3>
              <p className="text-gray-600">Set prices for each segment of the journey</p>
            </div>

            <div className="space-y-4">
              {formData.segmentPrices.map((segment, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
                  <div className="flex-1">
                    <div className="font-bold text-gray-900">
                      {segment.from} → {segment.to}
                    </div>
                    <div className="text-xs text-gray-500">{segment.distance}km</div>
                  </div>

                  <div className="w-32">
                    <label className="block mb-1 text-xs font-bold tracking-wider text-gray-500 uppercase">
                      Price (₹) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <IndianRupee size={14} className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        value={segment.price}
                        onChange={e => updateSegmentPrice(index, e.target.value)}
                        className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm ${
                          errors[`segment_${index}`] ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                        }`}
                        placeholder="0.00"
                        required
                      />
                    </div>
                    {errors[`segment_${index}`] && (
                      <p className="mt-1 text-xs text-red-500">{errors[`segment_${index}`]}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 mt-6 bg-blue-50 rounded-xl">
              <div className="flex items-center gap-2 text-blue-800">
                <AlertCircle size={16} />
                <span className="font-bold">Pricing Note</span>
              </div>
              <p className="mt-1 text-sm text-blue-700">
                Segment prices are for point-to-point travel. The system will automatically calculate fares for multi-stop journeys.
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Schedule */}
        {currentStep === 4 && (
          <div className="p-8 bg-white border border-gray-100 shadow-sm rounded-3xl">
            <div className="mb-6">
              <h3 className="mb-2 text-xl font-black text-gray-900">Trip Schedule</h3>
              <p className="text-gray-600">Configure when this trip will operate</p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block mb-3 text-xs font-bold tracking-wider text-gray-500 uppercase">
                  Schedule Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {[
                    { value: "once", label: "One-time" },
                    { value: "daily", label: "Daily" },
                    { value: "weekly", label: "Weekly" },
                    { value: "special", label: "Special Dates" }
                  ].map(type => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, scheduleType: type.value })}
                      className={`p-3 border rounded-xl font-bold transition-all ${
                        formData.scheduleType === type.value
                          ? 'border-primary bg-primary text-white'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-primary/50'
                      }`}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {formData.scheduleType === "once" && (
                <div>
                  <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                    Trip Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.tripDate}
                    onChange={e => setFormData({ ...formData, tripDate: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-4 focus:ring-primary/10 outline-none font-medium ${
                      errors.tripDate ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                    }`}
                    required
                  />
                  {errors.tripDate && <p className="mt-1 text-xs text-red-500">{errors.tripDate}</p>}
                </div>
              )}

              {(formData.scheduleType === "daily" || formData.scheduleType === "weekly") && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-4 focus:ring-primary/10 outline-none font-medium ${
                        errors.startDate ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                      }`}
                      required
                    />
                    {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>}
                  </div>

                  <div>
                    <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:ring-4 focus:ring-primary/10 outline-none font-medium ${
                        errors.endDate ? 'border-red-300 focus:border-red-500' : 'border-gray-200 focus:border-primary'
                      }`}
                      required
                    />
                    {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>}
                  </div>
                </div>
              )}

              {formData.scheduleType === "weekly" && (
                <div>
                  <label className="block mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">
                    Days of Week <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {WEEK_DAYS.map(day => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDayToggle(day)}
                        className={`px-4 py-2 border rounded-lg font-bold transition-all ${
                          formData.weeklyDays.includes(day)
                            ? 'border-primary bg-primary text-white'
                            : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-primary/50'
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                  {errors.weeklyDays && <p className="mt-1 text-xs text-red-500">{errors.weeklyDays}</p>}
                </div>
              )}

              {formData.scheduleType === "special" && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-bold tracking-wider text-gray-500 uppercase">
                      Special Dates <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={addSpecialDate}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-dark transition-colors"
                    >
                      <Plus size={14} /> Add Date
                    </button>
                  </div>

                  <div className="space-y-2">
                    {formData.specialDates.map((date, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="date"
                          value={date}
                          onChange={e => updateSpecialDate(index, e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="flex-1 px-3 py-2 font-medium border border-gray-200 rounded-lg outline-none bg-gray-50 focus:border-primary focus:ring-2 focus:ring-primary/10"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => removeSpecialDate(index)}
                          className="p-2 text-red-500 transition-colors rounded-lg hover:bg-red-50"
                        >
                          <AlertCircle size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {errors.specialDates && <p className="mt-1 text-xs text-red-500">{errors.specialDates}</p>}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-3 font-bold text-gray-700 transition-colors bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-3 font-bold text-white transition-all shadow-lg bg-primary hover:bg-primary-dark rounded-xl shadow-primary/20"
            >
              Next Step
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-3 font-bold text-white transition-all shadow-lg bg-primary hover:bg-primary-dark rounded-xl shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating Trip...
                </>
              ) : (
                <>
                  <CheckCircle size={16} />
                  Create Trip
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </OperatorLayout>
  );
}
