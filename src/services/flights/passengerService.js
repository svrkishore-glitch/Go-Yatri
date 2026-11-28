/**
 * passengerService.js
 * Helpers for passenger validation, saved passengers, and data normalization.
 */

export const PASSENGER_TYPES = {
  adult:  { label: "Adult",   ageRange: "12+ years",    minAge: 12 },
  child:  { label: "Child",   ageRange: "2–11 years",   minAge: 2,  maxAge: 11 },
  infant: { label: "Infant",  ageRange: "Below 2 years",minAge: 0,  maxAge: 1 },
};

export const defaultPassenger = (type = "adult") => ({
  type,
  title: "Mr",
  firstName: "",
  lastName: "",
  gender: "",
  dob: "",
  nationality: "Indian",
  idType: "Aadhaar Card",
  idNumber: "",
  email: "",
  phone: "",
  specialAssist: false,
});

export const validatePassenger = (pax, idx) => {
  const errs = {};
  if (!pax.firstName?.trim()) errs[`${idx}_firstName`] = "First name is required";
  if (!pax.lastName?.trim())  errs[`${idx}_lastName`]  = "Last name is required";
  if (idx === 0 && !pax.phone?.trim()) errs[`${idx}_phone`] = "Contact number required for lead passenger";
  return errs;
};

export const validateAllPassengers = (passengers) => {
  let errs = {};
  passengers.forEach((p, i) => {
    const pErrs = validatePassenger(p, i);
    errs = { ...errs, ...pErrs };
  });
  return errs;
};

export const formatPassengerName = (pax) =>
  `${pax.title || ""} ${pax.firstName || ""} ${pax.lastName || ""}`.trim();

export const buildPassengerList = ({ adults = 1, children = 0, infants = 0 }) => {
  const list = [];
  for (let i = 0; i < adults;   i++) list.push(defaultPassenger("adult"));
  for (let i = 0; i < children; i++) list.push(defaultPassenger("child"));
  for (let i = 0; i < infants;  i++) list.push(defaultPassenger("infant"));
  return list;
};
