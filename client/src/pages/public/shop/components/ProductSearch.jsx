import { Search, X } from "lucide-react";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";

export default function ProductSearch({ value, onChange }) {
  return (
    <div className="relative w-full sm:w-56">
      <Search
        size={16}
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 -translate-y-1/2 text-base-content/40"
      />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Tìm sản phẩm..."
        aria-label="Tìm kiếm sản phẩm"
        className={cn(
          fieldBaseClass,
          fieldNormalClass,
          "h-10 pr-10 pl-10 text-sm",
        )}
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Xóa tìm kiếm"
          className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-base-content/40 transition-colors hover:bg-base-300 hover:text-base-content"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
