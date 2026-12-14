import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
}) {
  return (
    <div className="flex items-center rounded-lg border border-base-content/15">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex size-10 items-center justify-center text-base-content/60 transition-colors hover:bg-base-300 disabled:opacity-30"
      >
        <Minus size={14} />
      </button>
      <span className="w-10 text-center text-sm font-semibold">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex size-10 items-center justify-center text-base-content/60 transition-colors hover:bg-base-300 disabled:opacity-30"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
