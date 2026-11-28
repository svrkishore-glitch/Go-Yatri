import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  updateEmail,
  updatePassword,
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc 
} from "firebase/firestore";
import { auth, db, googleProvider } from "../firebase/firebaseConfig";

/**
 * Login with Email and Password
 */
export async function loginWithEmail(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Get additional user data from Firestore
  const userData = await getUserData(user.uid);
  return { ...user, ...userData };
}

/**
 * Sign Up with Email and Password
 */
export async function signUpWithEmail(email, password) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

/**
 * Login with Google
 */
export async function loginWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  // Ensure user document exists with role
  await ensureUserRole(user.uid, user.email, user.displayName);

  const userData = await getUserData(user.uid);
  return { ...user, ...userData };
}

/**
 * Logout User
 */
export async function logout() {
  await signOut(auth);
}

/**
 * Get User Data from Firestore
 */
export async function getUserData(uid) {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
}

/**
 * Save User Details to Firestore
 */
export async function saveUserDetails(userData) {
  const { uid, ...details } = userData;
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, {
    ...details,
    uid,
    updatedAt: new Date().toISOString(),
  }, { merge: true });
}

/**
 * Update User Profile
 */
export async function updateUserProfile(uid, data) {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Ensure User has a role in Firestore (for Social Logins)
 */
export async function ensureUserRole(uid, email, name = "") {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid,
      email,
      name,
      role: "user",
      createdAt: new Date().toISOString()
    });
  }
}

/**
 * Get User by Email (check if exists)
 */
export async function getUserByEmail(email) {
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("email", "==", email));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    return querySnapshot.docs[0].data();
  }
  return null;
}

/**
 * Send Sign-in link to email (Passwordless)
 */
export async function sendEmailLoginLink(email) {
  const actionCodeSettings = {
    url: `${window.location.origin}/finish-login`,
    handleCodeInApp: true,
  };

  try {
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    window.localStorage.setItem("emailForSignIn", email);
    return true;
  } catch (error) {
    console.error("Email link error:", error);
    throw error;
  }
}

/**
 * Check if the current URL is an email sign-in link
 */
export function checkEmailSignInLink(url) {
  return isSignInWithEmailLink(auth, url);
}

/**
 * Complete sign-in with email link
 */
export async function completeEmailSignIn(email, url) {
  try {
    const result = await signInWithEmailLink(auth, email, url);
    window.localStorage.removeItem("emailForSignIn");
    return result.user;
  } catch (error) {
    console.error("Complete sign-in error:", error);
    throw error;
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch (error) {
    console.error("Password reset error:", error);
    throw error;
  }
}

export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

export { updateEmail, updatePassword };
