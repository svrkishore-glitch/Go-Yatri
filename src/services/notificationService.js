import { collection, addDoc, updateDoc, doc, query, where, orderBy, getDocs, onSnapshot, writeBatch, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { getUserData } from "./authService";
import { sendBookingEmail, sendCancellationEmail } from "./emailService";

// --- CREATE NOTIFICATION ---
export const createNotification = async ({ userId, role, type, title, message, relatedId = null }) => {
  try {
    const notifRef = collection(db, "notifications");
    await addDoc(notifRef, {
      userId,
      role,
      type, // 'booking', 'cancellation', 'offer', 'alert', 'commission'
      title,
      message,
      relatedId,
      isRead: false,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
};

// --- SYSTEM EVENT TRIGGERS ---

export const notifyBookingSuccess = async (bookingData, bookingId) => {
  const batch = writeBatch(db);
  const notifRef = collection(db, "notifications");

  const createNotif = (userId, role, type, title, message) => {
    batch.set(doc(notifRef), {
      userId, role, type, title, message, relatedId: bookingId, isRead: false, createdAt: new Date().toISOString()
    });
  };

  // 1. Notify User
  if (bookingData.userId) {
    createNotif(bookingData.userId, 'user', 'booking', 'Booking Confirmed', `Your trip from ${bookingData.from} to ${bookingData.to} is confirmed!`);
  }

  // 2. Notify Operator
  if (bookingData.operatorId) {
    createNotif(bookingData.operatorId, 'operator', 'booking', 'New Booking Received', `A new booking (${bookingData.selectedSeats?.length || 1} seats) was made on your trip.`);
  }

  // 3. Notify Admin (Optional, but fulfilling requirements)
  createNotif("ADMIN_BROADCAST", 'admin', 'alert', 'New System Booking', `Booking ${bookingId.substring(0,8)} was successfully processed.`);

  await batch.commit();

  // 4. Send Email Notification
  try {
    let targetEmail = bookingData.contact?.email;
    let targetName = "Traveler";
    
    if (bookingData.userId) {
      const userData = await getUserData(bookingData.userId);
      if (userData) {
        targetEmail = targetEmail || userData.email;
        targetName = userData.name || targetName;
      }
    }

    if (targetEmail) {
      await sendBookingEmail({ name: targetName, email: targetEmail }, { ...bookingData, id: bookingId });
    }
  } catch (e) {
    console.error("Failed to trigger booking email:", e);
  }
};

export const notifyBookingCancellation = async (bookingData, bookingId) => {
  const batch = writeBatch(db);
  const notifRef = collection(db, "notifications");

  const createNotif = (userId, role, type, title, message) => {
    batch.set(doc(notifRef), {
      userId, role, type, title, message, relatedId: bookingId, isRead: false, createdAt: new Date().toISOString()
    });
  };

  if (bookingData.userId) {
    createNotif(bookingData.userId, 'user', 'cancellation', 'Booking Cancelled', `Your trip from ${bookingData.from} to ${bookingData.to} has been cancelled. Refund initiated.`);
  }

  if (bookingData.operatorId) {
    createNotif(bookingData.operatorId, 'operator', 'cancellation', 'Booking Cancelled', `Seats released. A booking on your trip was cancelled.`);
  }

  createNotif("ADMIN_BROADCAST", 'admin', 'alert', 'Booking Cancelled', `Booking ${bookingId.substring(0,8)} was cancelled.`);

  await batch.commit();

  // 4. Send Email Notification
  try {
    let targetEmail = bookingData.contact?.email;
    let targetName = "Traveler";
    
    if (bookingData.userId) {
      const userData = await getUserData(bookingData.userId);
      if (userData) {
        targetEmail = targetEmail || userData.email;
        targetName = userData.name || targetName;
      }
    }

    if (targetEmail) {
      await sendCancellationEmail({ name: targetName, email: targetEmail }, { ...bookingData, id: bookingId });
    }
  } catch (e) {
    console.error("Failed to trigger cancellation email:", e);
  }
};

// --- READ & UPDATE NOTIFICATIONS ---

export const getUserNotifications = async (userId, role) => {
  try {
    const notifRef = collection(db, "notifications");
    // Admin receives broadcast alerts
    const targetUserId = role === 'admin' ? "ADMIN_BROADCAST" : userId;
    
    const q = query(
      notifRef, 
      where("userId", "==", targetUserId),
      where("role", "==", role)
    );
    const snap = await getDocs(q);
    const notifications = [];
    snap.forEach(d => notifications.push({ id: d.id, ...d.data() }));
    return notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error("Error fetching notifications", error);
    return [];
  }
};

// Real-time listener
export const subscribeToNotifications = (userId, role, callback) => {
  const notifRef = collection(db, "notifications");
  const targetUserId = role === 'admin' ? "ADMIN_BROADCAST" : userId;
  
  const q = query(
    notifRef, 
    where("userId", "==", targetUserId),
    where("role", "==", role)
  );

  return onSnapshot(q, (snap) => {
    const notifications = [];
    snap.forEach(d => notifications.push({ id: d.id, ...d.data() }));
    // Sort descending
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    callback(notifications);
  });
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const ref = doc(db, "notifications", notificationId);
    await updateDoc(ref, { isRead: true });
  } catch (error) {
    console.error("Error marking as read", error);
  }
};

export const markAllAsRead = async (userId, role) => {
  try {
    const notifRef = collection(db, "notifications");
    const targetUserId = role === 'admin' ? "ADMIN_BROADCAST" : userId;
    
    const q = query(
      notifRef, 
      where("userId", "==", targetUserId),
      where("role", "==", role),
      where("isRead", "==", false)
    );
    
    const snap = await getDocs(q);
    const batch = writeBatch(db);
    snap.forEach(d => {
      batch.update(d.ref, { isRead: true });
    });
    await batch.commit();
  } catch (error) {
    console.error("Error marking all as read", error);
  }
};

export const deleteNotification = async (notificationId) => {
  try {
    const ref = doc(db, "notifications", notificationId);
    await deleteDoc(ref);
  } catch (error) {
    console.error("Error deleting notification", error);
  }
};
