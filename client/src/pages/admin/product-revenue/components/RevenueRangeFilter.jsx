import { useMemo } from "react";

import NativeSelect from "@/components/ui/NativeSelect";
import { cn } from "@/utils/cn";
import { getDatePresets, matchPreset } from "@/utils/dateRange";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

// Khoảng ngày thu tiền dùng chung cho trang tổng quan và trang chi tiết sản phẩm.
export default function RevenueRangeFilter({ from, to, onChange }) {
  const presets = useMemo(() => getDatePresets(), []);
  const presetValue = matchPreset(presets, from, to);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <NativeSelect
        aria-label="Khoảng thời gian"
        value={presetValue}
        onChange={(e) => {
          const preset = presets.find((p) => p.value === e.target.value);
          if (preset) onChange({ from: preset.from, to: preset.to });
        }}
        selectClassName="w-auto"
      >
        {presetValue === "custom" && <option value="custom">Tuỳ chọn</option>}
        {presets.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </NativeSelect>

      <label className="flex items-center gap-2 text-sm text-base-content/60">
        Thu tiền từ
        <input
          type="date"
          value={from}
          max={to || undefined}
          onChange={(e) => onChange({ from: e.target.value })}
          className={controlClass}
        />
        đến
        <input
          type="date"
          value={to}
          min={from || undefined}
          onChange={(e) => onChange({ to: e.target.value })}
          className={controlClass}
        />
      </label>
    </div>
  );
}
