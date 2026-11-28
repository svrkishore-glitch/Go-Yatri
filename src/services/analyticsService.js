import { collection, query, getDocs, where, orderBy, getDoc, doc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Helper: safely convert Firestore Timestamp or string to JS Date
function toDate(val) {
  if (!val) return null;
  if (typeof val.toDate === "function") return val.toDate(); // Firestore Timestamp
  if (typeof val === "string" || typeof val === "number") return new Date(val);
  return null;
}

// Helper to group by date (YYYY-MM-DD)
const groupByDate = (items, dateField = 'createdAt', valueField = null) => {
  const result = {};
  items.forEach(item => {
    const d = toDate(item[dateField]);
    if (!d || isNaN(d.getTime())) return;
    const date = d.toISOString().split('T')[0];
    if (!result[date]) result[date] = 0;
    result[date] += valueField ? (Number(item[valueField]) || 0) : 1;
  });
  return Object.keys(result).sort().map(date => ({
    date,
    value: result[date]
  }));
};

// --- ADMIN ANALYTICS ---
export const getAdminAnalytics = async () => {
  // 1. Fetch Users
  const usersSnap = await getDocs(collection(db, "users"));
  let totalUsers = 0;
  let totalOperators = 0;
  
  usersSnap.forEach(d => {
    const u = d.data();
    if (u.role === "operator") totalOperators++;
    else totalUsers++; // Regular users
  });

  // 2. Fetch Trips
  const tripsSnap = await getDocs(collection(db, "trips"));
  const activeTrips = tripsSnap.docs.filter(d => d.data().status === "active" || d.data().status === "running").length;

  // 3. Fetch Bookings
  const bookingsSnap = await getDocs(collection(db, "bookings"));
  const operatorsSnap = await getDocs(query(collection(db, "users"), where("role", "==", "operator")));
  
  const operatorCommissionMap = {};
  operatorsSnap.forEach(d => {
    operatorCommissionMap[d.id] = d.data().commissionRate ?? 10;
  });

  let totalRevenue = 0;
  let totalProfit = 0;
  const allBookings = [];
  
  // Category counting
  const categoryUsage = { bus: 0, train: 0, flight: 0 };
  const routeCount = {};

  bookingsSnap.forEach(d => {
    const b = d.data();
    if (b.status !== "cancelled") {
      const gross = Number(b.payment?.total || b.total || b.amount || 0);
      const ticketPrice = Number(b.payment?.baseFare || b.payment?.ticketPrice || b.amount || 0);
      const serviceFee  = Number(b.payment?.platformFee || b.payment?.convenienceFee || b.payment?.serviceFee || 0);
      const discount    = Number(b.payment?.discount || 0);
      
      totalRevenue += gross;
      
      // Calculate Profit
      let profit = 0;
      if (b.operatorId && operatorCommissionMap[b.operatorId] !== undefined) {
        const commission = (ticketPrice * operatorCommissionMap[b.operatorId]) / 100;
        profit = commission + serviceFee - discount;
      } else {
        profit = serviceFee - discount;
      }
      totalProfit += profit;
      
      allBookings.push({ ...b, calculatedProfit: profit });
      
      const category = (b.category || b.type || b.bookingType || b.vehicleType || "bus").toLowerCase();
      if (category.includes("train")) categoryUsage.train++;
      else if (category.includes("flight")) categoryUsage.flight++;
      else categoryUsage.bus++;

      const routeKey = `${b.from} to ${b.to}`;
      routeCount[routeKey] = (routeCount[routeKey] || 0) + 1;
    }
  });

  // Time series for charts
  const bookingsOverTime = groupByDate(allBookings, 'createdAt');
  
  // Create Revenue and Profit over time
  const timeData = {};
  allBookings.forEach(b => {
    const d = toDate(b.createdAt);
    if (!d || isNaN(d.getTime())) return;
    const date = d.toISOString().split('T')[0];
    if (!timeData[date]) timeData[date] = { revenue: 0, profit: 0 };
    timeData[date].revenue += Number(b.payment?.total || b.total || b.amount || 0);
    timeData[date].profit += b.calculatedProfit || 0;
  });
  
  const revenueOverTime = Object.keys(timeData).sort().map(date => ({
    date,
    value: timeData[date].revenue,
    profit: timeData[date].profit
  }));

  // Top routes
  const topRoutes = Object.keys(routeCount)
    .map(name => ({ name, bookings: routeCount[name] }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  const categoryData = Object.keys(categoryUsage).map(name => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value: categoryUsage[name]
  })).filter(c => c.value > 0);

  return {
    totalUsers,
    totalOperators,
    totalBookings: allBookings.length,
    totalRevenue,
    totalProfit,
    activeTrips,
    bookingsOverTime,
    revenueOverTime,
    categoryData,
    topRoutes
  };
};

// --- OPERATOR ANALYTICS ---
export const getOperatorAnalytics = async (operatorId) => {
  // 1. Fetch Trips
  const tripsQ = query(collection(db, "trips"), where("operatorId", "==", operatorId));
  const tripsSnap = await getDocs(tripsQ);
  const totalTrips = tripsSnap.size;
  const tripIds = tripsSnap.docs.map(d => d.id);

  // 2. Fetch Bookings for these trips
  const bookingsQ = query(collection(db, "bookings"), where("operatorId", "==", operatorId));
  const bookingsSnap = await getDocs(bookingsQ);
  
  let totalRevenue = 0;
  const allBookings = [];
  
  bookingsSnap.forEach(d => {
    const b = d.data();
    if (b.status !== "cancelled") {
      totalRevenue += Number(b.payment?.total || b.total || b.amount || 0);
      allBookings.push(b);
    }
  });

  // 3. Payouts and Earnings
  const transfersQ = query(collection(db, "transfers"), where("operatorId", "==", operatorId));
  const transfersSnap = await getDocs(transfersQ);
  let totalPaid = 0;
  const payouts = [];
  transfersSnap.forEach(d => {
    const data = d.data();
    totalPaid += Number(data.amount || 0);
    payouts.push({ id: d.id, ...data });
  });

  payouts.sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() || new Date(a.createdAt).getTime() || 0;
    const dateB = b.createdAt?.toMillis?.() || new Date(b.createdAt).getTime() || 0;
    return dateB - dateA;
  });

  const operatorSnap = await getDoc(doc(db, "users", operatorId));
  const defaultCommissionRate = operatorSnap.data()?.commissionRate ?? 10;

  let totalEarnings = 0;
  let totalCommission = 0;
  allBookings.forEach(b => {
    const ticketPrice = Number(b.payment?.baseFare || b.payment?.ticketPrice || b.amount || 0);
    const commissionRate = b.commissionRate ?? defaultCommissionRate;
    const commission = b.commissionAmount ?? ((ticketPrice * commissionRate) / 100);
    totalCommission += commission;
    totalEarnings += (ticketPrice - commission);
  });

  const pendingPayout = Math.max(0, totalEarnings - totalPaid);

  // 4. Trip Performance (Seat Occupancy)
  let totalSeatsSold = 0;
  allBookings.forEach(b => {
    if (b.selectedSeats) totalSeatsSold += b.selectedSeats.length;
  });

  const totalCapacity = totalTrips * 40;
  const occupancyRate = totalCapacity > 0 ? ((totalSeatsSold / totalCapacity) * 100).toFixed(1) : 0;

  const bookingsOverTime = groupByDate(allBookings, 'createdAt');

  // Revenue per trip mapping
  const tripRevenue = {};
  allBookings.forEach(b => {
    if(!tripRevenue[b.tripId]) tripRevenue[b.tripId] = { id: b.tripId, revenue: 0, bookings: 0 };
    tripRevenue[b.tripId].revenue += Number(b.payment?.total || b.total || b.amount || 0);
    tripRevenue[b.tripId].bookings += 1;
  });

  const tripPerformance = Object.values(tripRevenue).map(t => {
    const tripDoc = tripsSnap.docs.find(d => d.id === t.id);
    const tripData = tripDoc ? tripDoc.data() : null;
    return {
      name: tripData ? `${tripData.from}-${tripData.to}` : t.id.substring(0,6),
      revenue: t.revenue,
      bookings: t.bookings
    };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  return {
    totalTrips,
    totalBookings: allBookings.length,
    totalRevenue,
    totalEarnings,
    totalCommission,
    totalPaid,
    pendingPayout,
    payouts,
    occupancyRate,
    bookingsOverTime,
    tripPerformance,
    commissionRate: defaultCommissionRate
  };
};
