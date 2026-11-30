/** Round numbered badge (slot positions, pairs). Color is optional decoration. */
export function NumberBadge({
  value,
  color = "#3a7bd5",
}: {
  value: number | string;
  color?: string;
}) {
  return (
    <span
      className="flex size-9 items-center justify-center rounded-full border-4 border-white text-lg font-black text-white shadow"
      style={{ background: color }}
    >
      {value}
    </span>
  );
}
