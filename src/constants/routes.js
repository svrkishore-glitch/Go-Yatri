/**
 * App-wide route path constants
 * Use these instead of hardcoded strings to prevent typos and enable refactoring.
 */

export const ROUTES = {
  // Public
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  SIGNUP_DETAILS: "/signup/details",
  SIGNUP_SUCCESS: "/signup/success",
  FORGOT_PASSWORD: "/forgot-password",
  FINISH_LOGIN: "/finish-login",
  RESET_SUCCESS: "/reset-success",


  // Bus flow
  BUS_RESULTS: "/bus",
  BUS_SEATS: "/bus/seats",
  BUS_PASSENGERS: "/bus/passengers",
  BUS_PAYMENT: "/bus/payment",
  BUS_CONFIRMATION: "/bus/confirmation",

  // Flight flow
  FLIGHT_RESULTS: "/flight/search",
  FLIGHT_PASSENGERS: "/flight/passenger-details",
  FLIGHT_PAYMENT: "/flight/payment",
  FLIGHT_CONFIRMATION: "/flight/confirmation",

  // Train flow
  TRAIN_RESULTS: "/train/search",
  TRAIN_PASSENGERS: "/train/passenger-details",
  TRAIN_PAYMENT: "/train/payment",
  TRAIN_CONFIRMATION: "/train/confirmation",

  // User dashboard
  MY_BOOKINGS: "/bookings",
  BOOKING_DETAILS: (id) => `/bookings/${id}`,
  CANCEL_BOOKING: (id) => `/bookings/${id}/cancel`,
  PROFILE: "/profile",
  NOTIFICATIONS: "/notifications",
  OFFERS: "/offers",
  SUPPORT: "/support",
  FAQS: "/faqs",
  SETTINGS: "/settings",
  SAVED_PASSENGERS: "/passengers",
  PRIVACY: "/privacy",
  TERMS: "/terms",

  // Admin
  ADMIN: "/admin",
  ADMIN_USERS: "/admin/users",
  ADMIN_OPERATORS: "/admin/operators",
  ADMIN_BOOKINGS: "/admin/bookings",
  ADMIN_OFFERS: "/admin/offers",

  ADMIN_REPORTS: "/admin/reports",
  ADMIN_NOTIFICATIONS: "/admin/notifications",
  ADMIN_REVENUE: "/admin/revenue",
  ADMIN_SETTINGS: "/admin/settings",

  // Operator
  OPERATOR: "/operator",
  OPERATOR_BUSES: "/operator/buses",
  OPERATOR_ROUTES: "/operator/routes",
  OPERATOR_CREATE_TRIP: "/operator/create-trip",
  OPERATOR_TRIPS: "/operator/trips",
  OPERATOR_SEATS: "/operator/seats",
  OPERATOR_BOOKINGS: "/operator/bookings",
  OPERATOR_REPORTS: "/operator/reports",
  OPERATOR_SETTINGS: "/operator/settings",
  OPERATOR_PROFILE: "/operator/profile",
};

/**
 * Booking status values — single source of truth
 */
export const BOOKING_STATUS = {
  CONFIRMED: "confirmed",
  PENDING: "pending",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

/**
 * Transport mode categories
 */
export const TRANSPORT_CATEGORY = {
  BUS: "bus",
  TRAIN: "train",
  FLIGHT: "flight",
};

/**
 * User roles
 */
export const USER_ROLES = {
  USER: "user",
  ADMIN: "admin",
  OPERATOR: "operator",
  AGENT: "agent",
};

/**
 * Seat status values
 */
export const SEAT_STATUS = {
  AVAILABLE: "available",
  LOCKED: "locked",
  BOOKED: "booked",
  SELECTED: "selected",
};
