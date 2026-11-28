/**
 * ADMIN OPERATOR SERVICE
 * Handles all operator-related operations (create, read, update, delete, status)
 */

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { db, secondaryAuth } from "../../firebase/firebaseConfig";
import { logAdminAction } from "./adminAuditService";

// Get all operators
export async function getAllOperators(adminUid) {
  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", "operator")
    );
    const snap = await getDocs(q);
    const operators = [];
    snap.forEach((doc) => {
      operators.push({ id: doc.id, ...doc.data() });
    });
    
    // Client-side sorting to avoid missing composite index error
    operators.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
      return dateB - dateA;
    });

    return operators;
  } catch (error) {
    console.error("Error fetching operators:", error);
    throw new Error("Failed to fetch operators");
  }
}

// Get single operator
export async function getOperatorById(operatorId) {
  try {
    const operatorRef = doc(db, "users", operatorId);
    const snap = await getDoc(operatorRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching operator:", error);
    throw error;
  }
}

// Create new operator
export async function createOperator(operatorData, adminUid) {
  try {
    const { name, email, phone, password } = operatorData;

    // Validate input
    if (!name || !email || !phone || !password) {
      throw new Error("Missing required fields");
    }

    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(
      secondaryAuth,
      email,
      password
    );
    const user = userCredential.user;

    // Update profile
    await updateProfile(user, { displayName: name });

    // Store in Firestore
    const operatorRef = doc(db, "users", user.uid);
    const commissionRate = Number(operatorData.commissionRate ?? 10);
    
    await setDoc(operatorRef, {
      name,
      email,
      phone,
      role: "operator",
      status: "active",
      isActive: true,
      commissionRate, // Use provided commission rate
      createdAt: serverTimestamp(),
      createdBy: adminUid,
      busCount: 0,
      totalEarnings: 0,
      totalTrips: 0,
      rating: 0,
      lastLogin: null,
    });

    // Sign out from secondary auth
    await secondaryAuth.signOut();

    // Log admin action
    await logAdminAction(adminUid, "CREATE_OPERATOR", {
      operatorId: user.uid,
      operatorName: name,
      operatorEmail: email,
      commissionRate,
    });

    return { id: user.uid, ...operatorData, commissionRate, role: "operator", status: "active" };
  } catch (error) {
    console.error("Error creating operator:", error);
    throw error;
  }
}

// Update operator
export async function updateOperator(operatorId, updateData, adminUid) {
  try {
    const operatorRef = doc(db, "users", operatorId);

    // Only allow updating certain fields
    const allowedFields = ["phone", "commissionRate"];
    const cleanData = {};

    Object.keys(updateData).forEach((key) => {
      if (allowedFields.includes(key)) {
        if (key === "commissionRate") {
          const rate = parseFloat(updateData[key]);
          if (isNaN(rate) || rate < 0 || rate > 100) {
            throw new Error("Commission rate must be between 0 and 100");
          }
          cleanData[key] = rate;
        } else {
          cleanData[key] = updateData[key];
        }
      }
    });

    if (Object.keys(cleanData).length > 0) {
      await updateDoc(operatorRef, cleanData);

      await logAdminAction(adminUid, "UPDATE_OPERATOR", {
        operatorId,
        updatedFields: Object.keys(cleanData),
      });
    }

    return true;
  } catch (error) {
    console.error("Error updating operator:", error);
    throw error;
  }
}

// Toggle operator status
export async function toggleOperatorStatus(operatorId, isActive, adminUid) {
  try {
    const operatorRef = doc(db, "users", operatorId);
    await updateDoc(operatorRef, {
      isActive,
      status: isActive ? "active" : "disabled",
    });

    await logAdminAction(adminUid, "TOGGLE_OPERATOR_STATUS", {
      operatorId,
      newStatus: isActive ? "active" : "disabled",
    });

    return true;
  } catch (error) {
    console.error("Error toggling operator status:", error);
    throw error;
  }
}

// Get operator analytics
export async function getOperatorAnalytics(operatorId) {
  try {
    // Get trips for this operator
    const tripsQ = query(
      collection(db, "tripInstances"),
      where("operatorId", "==", operatorId)
    );
    const tripsSnap = await getDocs(tripsQ);

    // Get bookings for this operator's trips
    const bookingsQ = query(
      collection(db, "bookings"),
      where("operatorId", "==", operatorId)
    );
    const bookingsSnap = await getDocs(bookingsQ);

    let totalRevenue = 0;
    let totalBookings = 0;
    let activeTrips = 0;

    bookingsSnap.forEach((doc) => {
      const data = doc.data();
      if (data.status === "confirmed" || data.status === "Confirmed") {
        totalRevenue += Number(data.price || data.total || 0);
      }
      totalBookings++;
    });

    tripsSnap.forEach((doc) => {
      if (doc.data().status === "active") activeTrips++;
    });

    return {
      totalRevenue,
      totalBookings,
      totalTrips: tripsSnap.size,
      activeTrips,
    };
  } catch (error) {
    console.error("Error fetching operator analytics:", error);
    return { totalRevenue: 0, totalBookings: 0, totalTrips: 0, activeTrips: 0 };
  }
}
