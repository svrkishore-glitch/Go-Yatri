/**
 * Pure seat availability validation used inside Firestore booking transactions.
 */
export function validateSeatForBooking(seat, { userId, isTripSeatBooking, fromOrder = 0, toOrder = 0, now = Date.now() }) {
  if (!seat) {
    throw new Error("Seat record is missing.");
  }

  if (!isTripSeatBooking && seat.status === "booked") {
    throw new Error(`Seat ${seat.seatNumber || ""} is already booked.`);
  }

  if (isTripSeatBooking) {
    const hasConflict = (seat.bookedSegments || []).some(
      (seg) => !(seg.toOrder <= fromOrder || seg.fromOrder >= toOrder)
    );
    if (hasConflict) {
      throw new Error(`Seat ${seat.seatNumber} was booked by someone else for this segment.`);
    }
  }

  if (seat.status === "locked") {
    const expiresMs =
      typeof seat.expiresAt?.toMillis === "function"
        ? seat.expiresAt.toMillis()
        : Number(seat.expiresAt) || 0;

    if (seat.lockedBy !== userId && expiresMs > now) {
      throw new Error(`Seat ${seat.seatNumber} is locked by someone else.`);
    }
    if (seat.lockedBy === userId && expiresMs <= now) {
      throw new Error(`Lock on seat ${seat.seatNumber} has expired.`);
    }
  }

  return true;
}
