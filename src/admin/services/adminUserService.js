/**
 * ADMIN USER SERVICE
 * Handles user management, blocking/unblocking users
 */

import {
  collection,
  query,
  getDocs,
  doc,
  updateDoc,
  orderBy,
} from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";
import { logAdminAction } from "./adminAuditService";

// Get all users (excluding admins)
export async function getAllRegularUsers() {
  try {
    const q = query(
      collection(db, "users"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    const users = [];
    snap.forEach((doc) => {
      const userData = doc.data();
      // Include regular users and exclude internal roles if needed
      users.push({ id: doc.id, ...userData });
    });
    return users;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("Failed to fetch users");
  }
}

// Get users by role
export async function getUsersByRole(role) {
  try {
    const q = query(
      collection(db, "users"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    const users = [];
    snap.forEach((doc) => {
      const userData = doc.data();
      if (userData.role === role) {
        users.push({ id: doc.id, ...userData });
      }
    });
    return users;
  } catch (error) {
    console.error("Error fetching users by role:", error);
    throw error;
  }
}

// Toggle user active status (block/unblock)
export async function toggleUserActiveStatus(userId, isActive, adminUid) {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      isActive,
      status: isActive ? "active" : "blocked",
    });

    await logAdminAction(adminUid, "TOGGLE_USER_STATUS", {
      userId,
      newStatus: isActive ? "active" : "blocked",
    });

    return true;
  } catch (error) {
    console.error("Error toggling user status:", error);
    throw error;
  }
}

// Get user stats
export async function getUserStats() {
  try {
    const q = query(collection(db, "users"));
    const snap = await getDocs(q);

    let totalUsers = 0;
    let totalOperators = 0;
    let activeUsers = 0;
    let blockedUsers = 0;

    snap.forEach((doc) => {
      const data = doc.data();
      if (data.role === "operator") {
        totalOperators++;
      } else if (data.role !== "admin") {
        totalUsers++;
      }

      if (data.isActive !== false) {
        activeUsers++;
      } else {
        blockedUsers++;
      }
    });

    return {
      totalUsers,
      totalOperators,
      activeUsers,
      blockedUsers,
      totalAccounts: snap.size,
    };
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return {
      totalUsers: 0,
      totalOperators: 0,
      activeUsers: 0,
      blockedUsers: 0,
      totalAccounts: 0,
    };
  }
}
