const PAGE = { width: 595, height: 842 };
const COLORS = {
  ink: "0.06 0.09 0.16",
  muted: "0.39 0.45 0.55",
  line: "0.89 0.91 0.94",
  soft: "0.97 0.98 0.99",
  brand: "1 0.42 0",
  brandDark: "0.76 0.25 0.05",
  navy: "0.10 0.18 0.35",
  green: "0.13 0.77 0.37",
  amber: "0.96 0.62 0.04",
  white: "1 1 1",
};

const currency = (value) => `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
const valueOr = (value, fallback = "N/A") => value || fallback;
const clean = (value = "") =>
  String(value)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " ");

const rgb = (color) => `${COLORS[color]} rg`;
const stroke = (color) => `${COLORS[color]} RG`;
const seatLabel = (seat) => seat?.label || seat?.seatNumber || seat?.seat || seat;
const passengerName = (p, index) =>
  p?.fullName || p?.name || `${p?.title || ""} ${p?.firstName || ""} ${p?.lastName || ""}`.trim() || `Passenger ${index + 1}`;

const modeIcon = (mode) => ({ bus: "BUS", train: "TRAIN", flight: "FLIGHT" }[mode?.toLowerCase()] || "TICKET");

export function buildTicketPayload({
  mode = "Bus",
  bookingId,
  pnr,
  operator,
  vehicleType,
  route,
  departure,
  arrival,
  duration,
  passengers = [],
  seats = [],
  fare = {},
  contact = {},
  status = "Confirmed",
  support = {},
  details = {},
}) {
  const normalizedMode = mode || "Bus";
  const seatLabels = (seats || []).map(seatLabel).filter(Boolean);
  const safePassengers = passengers.length ? passengers : [{ name: "Passenger", passengerType: "Adult" }];

  return {
    mode: normalizedMode,
    bookingId: bookingId || "N/A",
    pnr: pnr || "N/A",
    status: status || "Confirmed",
    operator: operator || (normalizedMode === "Flight" ? "GoYatri Airways" : "GoYatri Partner"),
    vehicleType: vehicleType || details.class || normalizedMode,
    route: {
      from: route?.from || route?.depCode || departure?.location || details.depCode || "Origin",
      to: route?.to || route?.arrCode || arrival?.location || details.arrCode || "Destination",
      date: route?.date || route?.journeyDate || route?.departureDate || details.date || "N/A",
      day: route?.day || "",
    },
    departure: {
      time: departure?.time || departure?.dep || details.depTime || "N/A",
      location: departure?.location || departure?.terminal || route?.from || details.depFull || "Origin",
      terminal: departure?.terminal || details.depTerminal || "",
    },
    arrival: {
      time: arrival?.time || arrival?.arr || details.arrTime || "N/A",
      location: arrival?.location || arrival?.terminal || route?.to || details.arrFull || "Destination",
      terminal: arrival?.terminal || details.arrTerminal || "",
    },
    duration: duration || details.duration || "N/A",
    passengers: safePassengers,
    seats: seatLabels,
    fare,
    contact,
    support: {
      email: support.email || "support@goyatri.com",
      phone: support.phone || "+91 98765 43210",
    },
    details,
  };
}

export function buildTicketPayloadFromBooking(booking = {}) {
  const type = booking.type || booking.bookingType || "bus";
  const isFlight = type === "flight";
  const isTrain = type === "train";
  const fd = booking.flightDetails || {};
  const train = booking.trainDetails || booking.train || {};
  const payment = booking.payment || {};
  const seats = booking.seats || booking.selectedSeats || [];

  return buildTicketPayload({
    mode: isFlight ? "Flight" : isTrain ? "Train" : "Bus",
    bookingId: booking.bookingId || booking.id,
    pnr: booking.pnr || booking.pnrNumber,
    status: booking.status || "Confirmed",
    operator: isFlight
      ? fd.airline || booking.airline || booking.operator
      : isTrain
        ? train.name || booking.trainName || booking.operator
        : booking.operator || booking.operatorName || booking.bus?.name,
    vehicleType: isFlight
      ? booking.cabinClass || booking.searchParams?.cabinClass || "Economy"
      : isTrain
        ? booking.class || booking.selectedClass?.label || booking.vehicleType || "Reserved Class"
        : booking.vehicleType || booking.bus?.type || "A/C Seater",
    route: {
      from: isFlight ? fd.depCode || booking.from : booking.from || booking.route?.from || train.from,
      to: isFlight ? fd.arrCode || booking.to : booking.to || booking.route?.to || train.to,
      date: booking.journeyDate || booking.date || booking.route?.date || booking.departureDate,
      day: booking.route?.day,
    },
    departure: {
      time: isFlight ? fd.dep : booking.departureTime || booking.bus?.departure?.time || train.depTime,
      location: isFlight ? fd.depFull || booking.from : booking.boardingPoint || booking.bus?.departure?.location || train.depCity,
      terminal: fd.depTerminal,
    },
    arrival: {
      time: isFlight ? fd.arr : booking.arrivalTime || booking.bus?.arrival?.time || train.arrTime,
      location: isFlight ? fd.arrFull || booking.to : booking.droppingPoint || booking.bus?.arrival?.location || train.arrCity,
      terminal: fd.arrTerminal,
    },
    duration: isFlight ? fd.dur : booking.duration || booking.bus?.duration || train.duration,
    passengers: booking.passengers || [],
    seats,
    fare: {
      baseFare: payment.ticketPrice || booking.fareBreakdown?.ticketSubtotal || booking.amount || booking.total,
      convenienceFee: payment.serviceFee || booking.fareBreakdown?.convenienceFee,
      gst: payment.gst || booking.fareBreakdown?.gst,
      discount: payment.discount || booking.fareBreakdown?.discount,
      total: payment.total || booking.fareBreakdown?.total || booking.total || booking.amount,
    },
    contact: booking.contact || booking.userInfo || {},
    details: {
      flightNumber: fd.flightNumber || booking.flightNumber,
      airline: fd.airline || booking.airline,
      baggage: fd.baggage,
      meal: fd.meal,
      depTerminal: fd.depTerminal,
      arrTerminal: fd.arrTerminal,
      trainNumber: train.number || booking.trainNumber,
      trainName: train.name || booking.trainName,
      coach: booking.coach || train.coach,
      berth: booking.berth,
      quota: booking.quota || "General",
      class: booking.class || booking.selectedClass?.label || booking.cabinClass,
      boardingPoint: booking.boardingPoint,
      droppingPoint: booking.droppingPoint,
    },
  });
}

export function getTicketFilename(ticket) {
  const mode = valueOr(ticket?.mode, "Travel").replace(/\s+/g, "_");
  const id = valueOr(ticket?.pnr && ticket.pnr !== "N/A" ? ticket.pnr : ticket?.bookingId, "Ticket").replace(/[^\w-]/g, "");
  return `GoYatri_${mode}_Ticket_${id}.pdf`;
}

function qrMatrix(value) {
  const text = String(value || "GoYatri");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  const cells = 25;
  return Array.from({ length: cells * cells }, (_, i) => {
    const row = Math.floor(i / cells);
    const col = i % cells;
    const inFinder =
      (row < 7 && col < 7) || (row < 7 && col >= cells - 7) || (row >= cells - 7 && col < 7);
    if (inFinder) {
      const r = row % 7;
      const c = col % 7;
      return r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
    }
    const n = Math.imul(hash + i * 97, 1103515245) >>> 0;
    return (n + row * 13 + col * 17) % 4 === 0;
  });
}

class PdfCanvas {
  constructor() {
    this.commands = [];
  }

  rect(x, y, w, h, fill = "white", border = null) {
    this.commands.push(`${rgb(fill)} ${x} ${y} ${w} ${h} re f`);
    if (border) this.commands.push(`${stroke(border)} ${x} ${y} ${w} ${h} re S`);
  }

  line(x1, y1, x2, y2, color = "line", width = 1) {
    this.commands.push(`${stroke(color)} ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  }

  text(value, x, y, { size = 10, color = "ink", bold = false } = {}) {
    this.commands.push("BT");
    this.commands.push(`/F${bold ? 2 : 1} ${size} Tf`);
    this.commands.push(rgb(color));
    this.commands.push(`${x} ${y} Td`);
    this.commands.push(`(${clean(value)}) Tj`);
    this.commands.push("ET");
  }

  paragraph(value, x, y, maxChars = 54, opts = {}) {
    const words = String(value || "").split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach((word) => {
      if (`${current} ${word}`.trim().length > maxChars) {
        lines.push(current);
        current = word;
      } else {
        current = `${current} ${word}`.trim();
      }
    });
    if (current) lines.push(current);
    lines.forEach((line, index) => this.text(line, x, y - index * 12, opts));
    return y - lines.length * 12;
  }

  label(label, value, x, y, w = 120) {
    this.text(label.toUpperCase(), x, y, { size: 7, color: "muted", bold: true });
    this.paragraph(valueOr(value), x, y - 13, Math.max(12, Math.floor(w / 5)), { size: 10, color: "ink", bold: true });
  }

  qr(value, x, y, size = 92) {
    this.rect(x - 6, y - 6, size + 12, size + 12, "white", "line");
    const cells = 25;
    const cell = size / cells;
    qrMatrix(value).forEach((filled, i) => {
      if (!filled) return;
      const col = i % cells;
      const row = Math.floor(i / cells);
      this.commands.push(`${rgb("navy")} ${(x + col * cell).toFixed(2)} ${(y + size - (row + 1) * cell).toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re f`);
    });
  }

  output() {
    return this.commands.join("\n");
  }
}

function drawModeDetails(pdf, ticket, x, y) {
  const mode = ticket.mode.toLowerCase();
  const d = ticket.details || {};
  if (mode === "flight") {
    pdf.label("Airline", d.airline || ticket.operator, x, y, 110);
    pdf.label("Flight No.", d.flightNumber || ticket.pnr, x + 135, y, 90);
    pdf.label("Cabin", ticket.vehicleType, x + 255, y, 90);
    pdf.label("Terminal / Gate", [d.depTerminal, d.gate || "Gate TBA"].filter(Boolean).join(" | "), x + 370, y, 110);
    return;
  }
  if (mode === "train") {
    pdf.label("Train", [d.trainNumber, d.trainName || ticket.operator].filter(Boolean).join(" - "), x, y, 170);
    pdf.label("Coach / Berth", [d.coach || "TBA", d.berth || ticket.seats.join(", ") || "TBA"].join(" / "), x + 190, y, 110);
    pdf.label("Class / Quota", [ticket.vehicleType, d.quota || "General"].join(" / "), x + 330, y, 135);
    return;
  }
  pdf.label("Operator", ticket.operator, x, y, 170);
  pdf.label("Bus Type", ticket.vehicleType, x + 190, y, 120);
  pdf.label("Seats", ticket.seats.join(", ") || "TBA", x + 330, y, 135);
}

function drawTicket(ticket) {
  const pdf = new PdfCanvas();
  const qrValue = JSON.stringify({
    bookingId: ticket.bookingId,
    pnr: ticket.pnr,
    mode: ticket.mode,
    passengerCount: ticket.passengers.length,
    journey: `${ticket.route.from}-${ticket.route.to} ${ticket.route.date}`,
  });

  pdf.rect(0, 0, PAGE.width, PAGE.height, "soft");
  pdf.rect(32, 38, 531, 760, "white", "line");
  pdf.rect(32, 722, 531, 76, "brand");
  pdf.rect(32, 682, 531, 40, "navy");

  pdf.text("GoYatri", 56, 765, { size: 25, color: "white", bold: true });
  pdf.text("Premium e-ticket and booking confirmation", 56, 747, { size: 9, color: "white" });
  pdf.text(`${modeIcon(ticket.mode)} E-TICKET`, 418, 765, { size: 14, color: "white", bold: true });
  pdf.text(`Status: ${ticket.status}`, 418, 747, { size: 10, color: "white", bold: true });

  pdf.text(ticket.route.from, 56, 701, { size: 20, color: "white", bold: true });
  pdf.text(ticket.departure.time, 56, 687, { size: 9, color: "white" });
  pdf.line(192, 703, 402, 703, "white", 0.7);
  pdf.text(ticket.duration, 265, 708, { size: 8, color: "white", bold: true });
  pdf.text(">", 294, 693, { size: 13, color: "white", bold: true });
  pdf.text(ticket.route.to, 425, 701, { size: 20, color: "white", bold: true });
  pdf.text(ticket.arrival.time, 425, 687, { size: 9, color: "white" });

  pdf.text("Booking ID", 56, 652, { size: 7, color: "muted", bold: true });
  pdf.text(ticket.bookingId, 56, 636, { size: 13, color: "ink", bold: true });
  pdf.text(ticket.mode === "Train" ? "PNR Number" : ticket.mode === "Flight" ? "Airline PNR" : "PNR", 205, 652, { size: 7, color: "muted", bold: true });
  pdf.text(ticket.pnr, 205, 636, { size: 13, color: "ink", bold: true });
  pdf.text("Journey Date", 354, 652, { size: 7, color: "muted", bold: true });
  pdf.text(`${ticket.route.date}${ticket.route.day ? ` (${ticket.route.day})` : ""}`, 354, 636, { size: 12, color: "ink", bold: true });

  pdf.qr(qrValue, 454, 575, 72);
  pdf.text("Scan to verify", 462, 562, { size: 8, color: "muted", bold: true });

  pdf.rect(56, 557, 366, 54, "soft", "line");
  pdf.label("Boarding", [ticket.departure.location, ticket.departure.terminal].filter(Boolean).join(" | "), 72, 590, 145);
  pdf.label("Dropping", [ticket.arrival.location, ticket.arrival.terminal].filter(Boolean).join(" | "), 238, 590, 145);

  pdf.text("Travel Details", 56, 532, { size: 13, color: "ink", bold: true });
  drawModeDetails(pdf, ticket, 56, 510);
  pdf.line(56, 476, 535, 476, "line");

  pdf.text("Passengers", 56, 454, { size: 13, color: "ink", bold: true });
  pdf.rect(56, 422, 479, 22, "navy");
  ["#", "Passenger", "Type", "Seat / Berth", "Status"].forEach((heading, index) => {
    pdf.text(heading, [68, 96, 292, 368, 468][index], 430, { size: 8, color: "white", bold: true });
  });

  const rows = ticket.passengers.slice(0, 7);
  rows.forEach((p, index) => {
    const y = 398 - index * 27;
    if (index % 2 === 0) pdf.rect(56, y - 6, 479, 24, "soft");
    const seat = p.seat || ticket.seats[index] || (ticket.mode === "Flight" ? `${index + 1}A` : "TBA");
    pdf.text(String(index + 1), 68, y, { size: 9, color: "ink", bold: true });
    pdf.text(passengerName(p, index).slice(0, 28), 96, y, { size: 9, color: "ink", bold: true });
    pdf.text(p.passengerType || p.type || p.gender || "Adult", 292, y, { size: 8, color: "muted" });
    pdf.text(seat, 368, y, { size: 9, color: "brand", bold: true });
    pdf.text(p.status || ticket.status, 468, y, { size: 8, color: "green", bold: true });
  });
  if (ticket.passengers.length > rows.length) {
    pdf.text(`+ ${ticket.passengers.length - rows.length} more passengers on this booking`, 68, 204, { size: 8, color: "muted" });
  }

  pdf.text("Fare Summary", 56, 184, { size: 13, color: "ink", bold: true });
  pdf.rect(56, 96, 220, 70, "soft", "line");
  [
    ["Ticket fare", currency(ticket.fare.baseFare ?? ticket.fare.ticketPrice ?? ticket.fare.total)],
    ["Convenience fee", currency(ticket.fare.convenienceFee ?? ticket.fare.serviceFee)],
    ["GST / Taxes", currency(ticket.fare.gst)],
    ["Discount", `- ${currency(Math.abs(ticket.fare.discount || 0))}`],
  ].forEach(([label, value], index) => {
    const y = 148 - index * 13;
    pdf.text(label, 70, y, { size: 8, color: "muted" });
    pdf.text(value, 188, y, { size: 8, color: index === 3 ? "green" : "ink", bold: true });
  });
  pdf.rect(304, 96, 231, 70, "white", "line");
  pdf.text("Total Paid", 322, 141, { size: 9, color: "muted", bold: true });
  pdf.text(currency(ticket.fare.total ?? ticket.fare.amount), 322, 117, { size: 20, color: "brand", bold: true });
  pdf.text("Inclusive of taxes where applicable", 322, 104, { size: 8, color: "muted" });

  pdf.rect(56, 56, 479, 28, "soft", "line");
  pdf.text("Support", 70, 70, { size: 8, color: "muted", bold: true });
  pdf.text(`${ticket.support.email} | ${ticket.support.phone}`, 120, 70, { size: 8, color: "ink", bold: true });
  pdf.text("Carry a valid government ID. This computer-generated ticket does not require a signature.", 70, 59, { size: 7, color: "muted" });

  return pdf.output();
}

function createPdfDocument(stream) {
  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObject("<< /Type /Catalog /Pages 2 0 R >>");
  addObject("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  addObject("placeholder-page");
  addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  addObject(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  objects[2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>";

  const chunks = ["%PDF-1.4\n"];
  const offsets = [0];
  objects.forEach((body, index) => {
    offsets.push(chunks.join("").length);
    chunks.push(`${index + 1} 0 obj\n${body}\nendobj\n`);
  });
  const xrefOffset = chunks.join("").length;
  chunks.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach((offset) => chunks.push(`${String(offset).padStart(10, "0")} 00000 n \n`));
  chunks.push(`trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: "application/pdf" });
}

export function generateTicketPdf(ticket) {
  return createPdfDocument(drawTicket(buildTicketPayload(ticket || {})));
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareTicketPdf(ticket) {
  const normalizedTicket = buildTicketPayload(ticket || {});
  const blob = generateTicketPdf(normalizedTicket);
  const filename = getTicketFilename(normalizedTicket);
  const file = new File([blob], filename, { type: "application/pdf" });

  if (navigator.canShare?.({ files: [file] }) && navigator.share) {
    await navigator.share({
      title: "GoYatri Ticket",
      text: `${normalizedTicket.mode} ticket ${normalizedTicket.pnr}`,
      files: [file],
    });
    return "shared";
  }

  if (navigator.share) {
    await navigator.share({
      title: "GoYatri Ticket",
      text: `${normalizedTicket.mode} ticket ${normalizedTicket.pnr} | Booking ${normalizedTicket.bookingId}`,
      url: window.location.href,
    });
    return "summary-shared";
  }

  downloadBlob(blob, filename);
  return "downloaded";
}
