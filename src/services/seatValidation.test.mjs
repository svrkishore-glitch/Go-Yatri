import assert from "node:assert/strict";
import test from "node:test";
import { validateSeatForBooking } from "./seatValidation.js";

test("rejects already-booked standard bus seat", () => {
  assert.throws(
    () =>
      validateSeatForBooking(
        { seatNumber: "A1", status: "booked", userId: "user-1" },
        { userId: "user-2", isTripSeatBooking: false, now: 1000 }
      ),
    /already booked/
  );
});

test("rejects seat locked by another user when lock has not expired", () => {
  assert.throws(
    () =>
      validateSeatForBooking(
        { seatNumber: "B2", status: "locked", lockedBy: "user-1", expiresAt: 5000 },
        { userId: "user-2", isTripSeatBooking: false, now: 2000 }
      ),
    /locked by someone else/
  );
});

test("allows booking when another user's lock has expired", () => {
  assert.equal(
    validateSeatForBooking(
      { seatNumber: "B2", status: "locked", lockedBy: "user-1", expiresAt: 1500 },
      { userId: "user-2", isTripSeatBooking: false, now: 2000 }
    ),
    true
  );
});

test("rejects expired lock held by the same user", () => {
  assert.throws(
    () =>
      validateSeatForBooking(
        { seatNumber: "C1", status: "locked", lockedBy: "user-1", expiresAt: 1500 },
        { userId: "user-1", isTripSeatBooking: false, now: 2000 }
      ),
    /has expired/
  );
});

test("rejects overlapping segment in tripSeats and allows disjoint segment", () => {
  const tripSeat = {
    seatNumber: "D4",
    status: "booked",
    bookedSegments: [{ fromOrder: 1, toOrder: 3, bookingId: "bk-1" }],
  };

  assert.throws(
    () =>
      validateSeatForBooking(tripSeat, {
        userId: "user-2",
        isTripSeatBooking: true,
        fromOrder: 2,
        toOrder: 4,
      }),
    /booked by someone else for this segment/
  );

  assert.equal(
    validateSeatForBooking(tripSeat, {
      userId: "user-2",
      isTripSeatBooking: true,
      fromOrder: 3,
      toOrder: 5,
    }),
    true
  );
});
