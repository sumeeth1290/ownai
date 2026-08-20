export function VegDot({ veg, className = "" }: { veg: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex h-4 w-4 items-center justify-center rounded-[3px] border ${
        veg ? "border-emerald-600" : "border-red-600"
      } ${className}`}
      title={veg ? "Veg" : "Non-veg"}
    >
      <span className={`h-2 w-2 rounded-full ${veg ? "bg-emerald-600" : "bg-red-600"}`} />
    </span>
  );
}
