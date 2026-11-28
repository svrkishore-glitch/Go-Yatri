/**
 * ADMIN AUDIT SERVICE
 * Tracks all admin actions for security, compliance, and debugging
 */

import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  serverTimestamp,
  limit,
} from "firebase/firestore";
import { db } from "../../firebase/firebaseConfig";

/**
 * Log an admin action
 * @param {string} adminUid - UID of the admin performing the action
 * @param {string} action - Type of action (CREATE_OPERATOR, UPDATE_AGENT, etc.)
 * @param {object} details - Details about the action
 */
export async function logAdminAction(adminUid, action, details = {}) {
  try {
    await addDoc(collection(db, "adminAuditLogs"), {
      adminUid,
      action,
      details,
      timestamp: serverTimestamp(),
      ipAddress: null, // Can be added if you have access to IP
      userAgent: navigator?.userAgent || null,
    });
  } catch (error) {
    console.error("Error logging admin action:", error);
    // Don't throw - audit logging should not break the main operation
  }
}

/**
 * Get audit logs for a specific admin
 */
export async function getAdminLogs(adminUid, limitCount = 100) {
  try {
    const q = query(
      collection(db, "adminAuditLogs"),
      where("adminUid", "==", adminUid),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    const logs = [];
    snap.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return logs;
  } catch (error) {
    console.error("Error fetching admin logs:", error);
    return [];
  }
}

/**
 * Get all audit logs (for super-admin)
 */
export async function getAllAuditLogs(limitCount = 500) {
  try {
    const q = query(
      collection(db, "adminAuditLogs"),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    const logs = [];
    snap.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return logs;
  } catch (error) {
    console.error("Error fetching all audit logs:", error);
    return [];
  }
}

/**
 * Get audit logs by action type
 */
export async function getLogsByAction(action, limitCount = 100) {
  try {
    const q = query(
      collection(db, "adminAuditLogs"),
      where("action", "==", action),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    const logs = [];
    snap.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return logs;
  } catch (error) {
    console.error("Error fetching logs by action:", error);
    return [];
  }
}

/**
 * Get audit logs for a specific target, such as an operator
 */
export async function getTargetAuditLogs(targetId, limitCount = 100) {
  try {
    const q = query(
      collection(db, "adminAuditLogs"),
      where("details.operatorId", "==", targetId),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );

    const snap = await getDocs(q);

    const logs = [];
    snap.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return logs;
  } catch (error) {
    console.error("Error fetching target audit logs:", error);
    return [];
  }
}
