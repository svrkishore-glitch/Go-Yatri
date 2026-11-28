/**
 * validation.js
 * Reusable form validation helpers for GoYatri booking flows.
 */

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).trim().toLowerCase());
};

/**
 * Validate Indian mobile number (10 digits, starts with 6-9)
 */
export const isValidMobile = (mobile) => {
  return /^[6-9]\d{9}$/.test(String(mobile).trim());
};

/**
 * Validate UPI ID format
 */
export const isValidUpiId = (upiId) => {
  return /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/.test(String(upiId).trim());
};

/**
 * Validate Indian PAN card
 */
export const isValidPAN = (pan) => {
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(pan).toUpperCase().trim());
};

/**
 * Validate Aadhaar (12 digits)
 */
export const isValidAadhaar = (aadhaar) => {
  return /^\d{12}$/.test(String(aadhaar).trim());
};

/**
 * Validate passenger name (letters and spaces only, 2-50 chars)
 */
export const isValidName = (name) => {
  return /^[a-zA-Z\s]{2,50}$/.test(String(name).trim());
};

/**
 * Validate age (1-120)
 */
export const isValidAge = (age) => {
  const n = Number(age);
  return !isNaN(n) && n >= 1 && n <= 120;
};

/**
 * Validate a date string is in YYYY-MM-DD format and is today or future
 */
export const isValidFutureDate = (dateStr) => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !isNaN(date.getTime()) && date >= today;
};

/**
 * Get error message for a field
 * @param {string} field
 * @param {*} value
 * @returns {string|null} error message or null if valid
 */
export const getFieldError = (field, value) => {
  const val = String(value ?? "").trim();
  switch (field) {
    case "email":
      return val && !isValidEmail(val) ? "Invalid email address" : null;
    case "mobile":
    case "phone":
      return val && !isValidMobile(val) ? "Enter valid 10-digit mobile number" : null;
    case "name":
    case "fullName":
      return !val ? "Name is required" : !isValidName(val) ? "Name must be 2-50 letters" : null;
    case "age":
      return !val ? "Age is required" : !isValidAge(val) ? "Enter valid age (1-120)" : null;
    case "upiId":
      return val && !isValidUpiId(val) ? "Invalid UPI ID format (e.g. mobile@upi)" : null;
    default:
      return null;
  }
};

/**
 * Validate a full passenger object
 * @param {{ name?: string, fullName?: string, age?: number, gender?: string, email?: string, phone?: string }} passenger
 * @returns {{ [key: string]: string }} errors map
 */
export const validatePassenger = (passenger, index = 0) => {
  const errors = {};
  const prefix = `${index}_`;

  const name = passenger.name || passenger.fullName || "";
  if (!name.trim()) errors[`${prefix}name`] = "Full name is required";
  else if (!isValidName(name)) errors[`${prefix}name`] = "Name must contain only letters (2-50 chars)";

  if (passenger.age !== undefined) {
    if (!passenger.age) errors[`${prefix}age`] = "Age is required";
    else if (!isValidAge(passenger.age)) errors[`${prefix}age`] = "Enter valid age (1-120)";
  }

  if (passenger.email && !isValidEmail(passenger.email)) {
    errors[`${prefix}email`] = "Invalid email address";
  }

  return errors;
};

/**
 * Validate contact details for booking
 */
export const validateContactDetails = (contact) => {
  const errors = {};
  if (!contact?.email || !isValidEmail(contact.email)) {
    errors.email = "Valid email is required for booking confirmation";
  }
  if (!contact?.mobile || !isValidMobile(contact.mobile)) {
    errors.mobile = "Valid 10-digit mobile number required";
  }
  return errors;
};
