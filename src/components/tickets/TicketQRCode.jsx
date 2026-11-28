function buildCells(value) {
  const text = String(value || "GoYatri");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  const cells = 25;

  return Array.from({ length: cells * cells }, (_, index) => {
    const row = Math.floor(index / cells);
    const col = index % cells;
    const finder =
      (row < 7 && col < 7) || (row < 7 && col >= cells - 7) || (row >= cells - 7 && col < 7);

    if (finder) {
      const r = row % 7;
      const c = col % 7;
      return r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
    }

    const mixed = Math.imul(hash + index * 97, 1103515245) >>> 0;
    return (mixed + row * 13 + col * 17) % 4 === 0;
  });
}

export default function TicketQRCode({ value, size = 140, className = "" }) {
  const cells = buildCells(value);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 25 25"
      shapeRendering="crispEdges"
      className={className}
      aria-label="Ticket verification QR code"
      role="img"
    >
      <rect width="25" height="25" fill="#FFFFFF" />
      {cells.map((filled, index) =>
        filled ? (
          <rect
            key={index}
            x={index % 25}
            y={Math.floor(index / 25)}
            width="1"
            height="1"
            fill="#1A2E5A"
          />
        ) : null
      )}
    </svg>
  );
}
