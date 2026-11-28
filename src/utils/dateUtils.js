/**
 * dateUtils.js
 * Centralized date formatting and parsing utilities for GoYatri.
 */

/**
 * Format a date string or Date object to human-readable format
 * @param {string|Date} dateInput
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {string}
 */
export const formatDate = (dateInput, options = {}) => {
  if (!dateInput) return "—";
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...options,
    });
  } catch {
    return "—";
  }
};

/**
 * Format to short date: "08 May 2026"
 */
export const formatShortDate = (dateInput) =>
  formatDate(dateInput, { day: "2-digit", month: "short", year: "numeric" });

/**
 * Format to long date with weekday: "Friday, 08 May 2026"
 */
export const formatLongDate = (dateInput) =>
  formatDate(dateInput, { weekday: "long", day: "2-digit", month: "long", year: "numeric" });

/**
 * Format ISO timestamp to time string: "10:30 AM"
 */
export const formatTime = (dateInput) => {
  if (!dateInput) return "—";
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return "—";
  }
};

/**
 * Format ISO timestamp to relative time: "2 hours ago", "just now"
 */
export const formatRelativeTime = (dateInput) => {
  if (!dateInput) return "";
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    const diffMs = Date.now() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) return "just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatShortDate(date);
  } catch {
    return "";
  }
};

/**
 * Get today's date in YYYY-MM-DD format (used for Firestore queries)
 */
export const getTodayISO = () => new Date().toISOString().split("T")[0];

/**
 * Format YYYY-MM-DD to "08 May 2026"
 */
export const formatISODate = (isoDate) => {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${d} ${months[parseInt(m) - 1]} ${y}`;
};

/**
 * Convert Firestore Timestamp or ISO string to JS Date
 */
export const toDate = (val) => {
  if (!val) return null;
  if (typeof val.toDate === "function") return val.toDate();
  if (typeof val === "string" || typeof val === "number") return new Date(val);
  return null;
};
