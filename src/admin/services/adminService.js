import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  setDoc,
  serverTimestamp 
} from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";

// --- DASHBOARD OVERVIEW ---
export async function getDashboardStats() {
  try {
    // Note: In a real production app with millions of records, you'd use aggregation queries (count()) 
    // or Cloud Functions to maintain these counts. For now, we fetch docs.
    const usersSnap = await getDocs(collection(db, "users"));
    const bookingsSnap = await getDocs(collection(db, "bookings"));
    
    let totalRevenue = 0;
    const bookings = [];
    let activeTripsCount = 0;

    bookingsSnap.forEach(doc => {
      const data = doc.data();
      bookings.push({ id: doc.id, ...data });
      if (data.status === "confirmed" || data.status === "Confirmed" || data.paymentStatus === "paid") {
        totalRevenue += Number(data.payment?.total || data.total || data.amount || 0);
      }
      if (data.status === "pending" || data.status === "Pending" || data.status === "Confirmed") {
        activeTripsCount++;
      }
    });

    // Recent bookings
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"), limit(5));
    const recentSnap = await getDocs(q);
    const recentBookings = [];
    recentSnap.forEach(doc => recentBookings.push({ id: doc.id, ...doc.data() }));

    return {
      totalUsers: usersSnap.size,
      totalBookings: bookingsSnap.size,
      totalRevenue,
      activeTrips: activeTripsCount,
      recentBookings
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
}

// --- USERS MANAGEMENT ---
export async function getAllUsers() {
  try {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const users = [];
    snap.forEach(doc => users.push({ id: doc.id, ...doc.data() }));
    return users;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
}

// Removed updateUserStatus
// --- BOOKINGS MANAGEMENT ---
export async function getAllBookings() {
  try {
    const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const bookings = [];
    snap.forEach(doc => bookings.push({ id: doc.id, ...doc.data() }));
    return bookings;
  } catch (error) {
    console.error("Error fetching bookings:", error);
    throw error;
  }
}

// --- OFFERS MANAGEMENT ---
export async function getAllOffers() {
  try {
    const q = query(collection(db, "offers"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const offers = [];
    snap.forEach(doc => offers.push({ id: doc.id, ...doc.data() }));
    return offers;
  } catch (error) {
    console.error("Error fetching offers:", error);
    return []; // Return empty array if collection doesn't exist yet
  }
}

export async function createOffer(offerData) {
  try {
    const docRef = await addDoc(collection(db, "offers"), {
      ...offerData,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, ...offerData };
  } catch (error) {
    console.error("Error creating offer:", error);
    throw error;
  }
}

export async function updateOffer(offerId, offerData) {
  try {
    const offerRef = doc(db, "offers", offerId);
    await updateDoc(offerRef, offerData);
  } catch (error) {
    console.error("Error updating offer:", error);
    throw error;
  }
}

export async function deleteOffer(offerId) {
  try {
    const offerRef = doc(db, "offers", offerId);
    await deleteDoc(offerRef);
  } catch (error) {
    console.error("Error deleting offer:", error);
    throw error;
  }
}



// --- ROLE MANAGEMENT ---
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { secondaryAuth } from "../../firebase/firebaseConfig";

export async function createOperator(operatorData) {
  try {
    // Create user in Firebase Auth using secondary app
    const userCredential = await createUserWithEmailAndPassword(
      secondaryAuth,
      operatorData.email,
      operatorData.password
    );
    const user = userCredential.user;

    // Update profile
    await updateProfile(user, { displayName: operatorData.name });

    // Store in Firestore users collection with role "operator"
    await setDoc(doc(db, "users", user.uid), {
      name: operatorData.name,
      email: operatorData.email,
      phone: operatorData.phone,
      role: "operator",
      isActive: true,
      createdAt: serverTimestamp(),
    });

    // Sign out from secondary auth immediately
    await secondaryAuth.signOut();

    return { id: user.uid, ...operatorData, role: "operator" };
  } catch (error) {
    console.error("Error creating operator:", error);
    throw error;
  }
}

export async function getOperators() {
  try {
    const q = query(collection(db, "users"), where("role", "==", "operator"));
    const snap = await getDocs(q);
    const operators = [];
    snap.forEach(doc => operators.push({ id: doc.id, ...doc.data() }));
    
    // Sort client-side to avoid index error
    operators.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
      return dateB - dateA;
    });

    return operators;
  } catch (error) {
    console.error("Error fetching operators:", error);
    throw error;
  }
}

export async function toggleUserActiveStatus(userId, isActive) {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { isActive });
  } catch (error) {
    console.error("Error toggling user status:", error);
    throw error;
  }
}

// --- REVENUE & PAYOUTS MANAGEMENT ---
export async function getRevenueStats() {
  try {
    const bookingsSnap = await getDocs(collection(db, "bookings"));
    const transfersSnap = await getDocs(collection(db, "transfers"));
    const operatorsSnap = await getDocs(query(collection(db, "users"), where("role", "==", "operator")));
    
    let totalRevenue = 0; // Total money collected from users
    let platformProfit = 0; // Admin's total earnings
    let totalTax = 0; // Total GST collected
    const operatorStats = {};
    const categoryStats = {
      bus: { revenue: 0, profit: 0, tax: 0 },
      flight: { revenue: 0, profit: 0, tax: 0 },
      train: { revenue: 0, profit: 0, tax: 0 }
    };

    // Initialize operator stats
    operatorsSnap.forEach(doc => {
      const op = doc.data();
      operatorStats[doc.id] = {
        id: doc.id,
        name: op.name,
        email: op.email,
        commissionRate: op.commissionRate ?? 10,
        totalEarnings: 0,
        paidAmount: 0,
        pendingAmount: 0
      };
    });

    // Calculate earnings from bookings
    bookingsSnap.forEach(doc => {
      const b = doc.data();
      if (b.status !== "cancelled") {
        const totalPaid   = Number(b.payment?.total || b.total || b.amount || 0);
        const ticketPrice = Number(b.payment?.baseFare || b.payment?.ticketPrice || b.amount || 0);
        const serviceFee  = Number(b.payment?.platformFee || b.payment?.convenienceFee || b.payment?.serviceFee || 0);
        const discount    = Number(b.payment?.discount || 0);
        const tax         = Number(b.payment?.gst || 0);
        const category = (b.category || b.type || "bus").toLowerCase();
        
        totalRevenue += totalPaid;
        totalTax += tax;
        if (categoryStats[category]) {
            categoryStats[category].revenue += totalPaid;
            categoryStats[category].tax += tax;
        }
        
        let currentProfit = 0;

        if (b.operatorId && operatorStats[b.operatorId]) {
          const op = operatorStats[b.operatorId];
          const commissionRate = b.commissionRate ?? op.commissionRate;
          const commission = b.commissionAmount ?? ((ticketPrice * commissionRate) / 100);
          const operatorShare = ticketPrice - commission;
          
          op.totalEarnings += operatorShare;
          
          // Platform profit = (Ticket Commission) + (Service Fee) - (Discount)
          currentProfit = (commission + serviceFee - discount);
          platformProfit += currentProfit;
        } else {
          // If no operator (e.g. Flights/Trains usually via API), 
          // we assume the profit is the Service Fee minus Discount, 
          // as the ticketPrice goes to the external provider.
          currentProfit = (serviceFee - discount);
          platformProfit += currentProfit;
        }

        if (categoryStats[category]) categoryStats[category].profit += currentProfit;
      }
    });

    // Calculate total paid amounts from transfers
    transfersSnap.forEach(doc => {
      const t = doc.data();
      if (operatorStats[t.operatorId]) {
        operatorStats[t.operatorId].paidAmount += Number(t.amount);
      }
    });

    // Calculate pending amounts
    Object.values(operatorStats).forEach(op => {
      op.pendingAmount = Math.max(0, op.totalEarnings - op.paidAmount);
    });

    const totalPayouts = Object.values(operatorStats).reduce((sum, op) => sum + op.paidAmount, 0);

    // Time-series data (Daily stats for the last 30 days)
    const dailyData = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    bookingsSnap.forEach(doc => {
      const b = doc.data();
      if (b.status !== "cancelled") {
        const date = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || Date.now());
        if (date >= thirtyDaysAgo) {
          const dateStr = date.toISOString().split('T')[0];
          if (!dailyData[dateStr]) {
            dailyData[dateStr] = { date: dateStr, revenue: 0, profit: 0 };
          }
          
          const ticketPrice = Number(b.payment?.baseFare || b.payment?.ticketPrice || b.amount || 0);
          const serviceFee  = Number(b.payment?.platformFee || b.payment?.convenienceFee || b.payment?.serviceFee || 0);
          const discount    = Number(b.payment?.discount || 0);
          
          let profit = 0;
          if (b.operatorId && operatorStats[b.operatorId]) {
            const op = operatorStats[b.operatorId];
            const commissionRate = b.commissionRate ?? op.commissionRate;
            const commission = b.commissionAmount ?? ((ticketPrice * commissionRate) / 100);
            profit = commission + serviceFee - discount;
          } else {
            profit = serviceFee - discount;
          }

          dailyData[dateStr].revenue += Number(b.payment?.total || b.total || 0);
          dailyData[dateStr].profit += profit;
        }
      }
    });

    const dailyStats = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalRevenue,
      totalProfit: platformProfit,
      totalTax,
      totalPayouts,
      totalPending: Object.values(operatorStats).reduce((sum, op) => sum + op.pendingAmount, 0),
      categoryBreakdown: categoryStats,
      operatorBreakdown: Object.values(operatorStats).sort((a, b) => b.totalEarnings - a.totalEarnings),
      dailyStats
    };
  } catch (error) {
    console.error("Error fetching revenue stats:", error);
    throw error;
  }
}

export async function getTransferHistory() {
  try {
    const q = query(collection(db, "transfers"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const transfers = [];
    snap.forEach(doc => transfers.push({ id: doc.id, ...doc.data() }));
    return transfers;
  } catch (error) {
    console.error("Error fetching transfer history:", error);
    return [];
  }
}

export async function recordPayout(payoutData) {
  try {
    const docRef = await addDoc(collection(db, "transfers"), {
      ...payoutData,
      createdAt: serverTimestamp(),
      status: "completed"
    });
    return { id: docRef.id, ...payoutData };
  } catch (error) {
    console.error("Error recording payout:", error);
    throw error;
  }
}

// --- PLATFORM SETTINGS ---
export async function getPlatformSettings() {
  try {
    const docRef = doc(db, "platformSettings", "global");
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data();
    } else {
      // Default settings
      const defaults = {
        busServiceFee: 40,
        trainServiceFee: 40,
        flightServiceFee: 300,
        gstRate: 0,
        updatedAt: serverTimestamp()
      };
      await setDoc(docRef, defaults);
      return defaults;
    }
  } catch (error) {
    console.error("Error fetching platform settings:", error);
    return null;
  }
}

export async function updatePlatformSettings(settings) {
  try {
    const docRef = doc(db, "platformSettings", "global");
    await updateDoc(docRef, {
      ...settings,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating platform settings:", error);
    throw error;
  }
}

export async function updateAdminProfile(uid, profileData) {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error("Error updating admin profile:", error);
    throw error;
  }
}
