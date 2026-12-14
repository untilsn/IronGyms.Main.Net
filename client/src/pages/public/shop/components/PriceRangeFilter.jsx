import { useEffect, useState } from "react";
import { Slider } from "primereact/slider";
import { RotateCcw } from "lucide-react";
import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { formatCurrency } from "@/utils/formatCurrency";

// Dùng modifier "!" (important) cho mọi thuộc tính ĐỊNH VỊ (position, top, transform,
// width, height) - CSS theme gốc của PrimeReact không nằm trong layer nào nên luôn thắng
// class Tailwind thường trong pt; chỉ !important mới chắc chắn đè được, bất kể thứ tự nạp CSS.
// Không đụng "left" vì đó là % do chính Slider tính toán theo giá trị kéo, để nguyên.
const sliderPt = {
  root: {
    className: "!relative !h-1.5 !w-full !rounded-full !bg-base-300",
  },
  range: {
    className: "!absolute !h-full !rounded-full !bg-primary",
  },
  handle: {
    className: cn(
      "!absolute !top-1/2 !h-4 !w-4 !-translate-y-1/2 !rounded-full",
      "!border-2 !border-primary !bg-base-100 !shadow-md",
      "!cursor-grab transition-transform hover:scale-110 active:!cursor-grabbing",
      "focus-visible:!outline-none focus-visible:!ring-2 focus-visible:!ring-primary/40",
    ),
  },
};

// Input nhập tay song song với kéo thanh trượt - hiển thị số có dấu chấm ngăn cách
// khi rời focus, nhưng cho gõ số thuần (không ký tự) lúc đang nhập.
function PriceNumberInput({ label, value, onCommit, min, max }) {
  const [text, setText] = useState(String(value));

  useEffect(() => setText(String(value)), [value]);

  const commit = () => {
    const parsed = parseInt(text.replace(/\D/g, ""), 10);
    const clamped = Number.isNaN(parsed)
      ? value
      : Math.min(max, Math.max(min, parsed));
    setText(String(clamped));
    onCommit(clamped);
  };

  return (
    <label className="flex-1">
      <span className="mb-1 block text-[11px] text-base-content/50">
        {label}
      </span>
      <input
        inputMode="numeric"
        value={text}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className={cn(fieldBaseClass, fieldNormalClass, "px-3 py-1.5 text-xs")}
      />
    </label>
  );
}

export default function PriceRangeFilter({ min, max, value, onApply }) {
  const [draft, setDraft] = useState(value);

  useEffect(() => setDraft(value), [value]);

  const isDirty = draft[0] !== value[0] || draft[1] !== value[1];
  const isDefault = draft[0] === min && draft[1] === max;

  const setMinDraft = (v) => setDraft(([, dMax]) => [Math.min(v, dMax), dMax]);
  const setMaxDraft = (v) => setDraft(([dMin]) => [dMin, Math.max(v, dMin)]);

  const handleReset = () => {
    const defaultRange = [min, max];
    setDraft(defaultRange);
    onApply(defaultRange);
  };

  return (
    // pb-6: tạo khoảng cách thật giữa nội dung component và đường kẻ chia do divide-y
    // ở ShopSidebar vẽ ngay sát mép dưới - divide-y chỉ thêm border, không tự có margin,
    // nên phải tự chừa padding-bottom ở đây thì đường kẻ mới tách rời khỏi nút "Đặt lại".
    <div className="pb-6">
      <h3 className="mb-4 text-xs font-bold tracking-widest text-primary uppercase">
        Lọc theo giá
      </h3>

      <div className="px-2 py-2">
        <Slider
          value={draft}
          onChange={(e) => setDraft(e.value)}
          range
          min={min}
          max={max}
          step={10000}
          pt={sliderPt}
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <PriceNumberInput
          label="Từ"
          value={draft[0]}
          min={min}
          max={draft[1]}
          onCommit={setMinDraft}
        />
        <span className="mt-4 text-base-content/30">–</span>
        <PriceNumberInput
          label="Đến"
          value={draft[1]}
          min={draft[0]}
          max={max}
          onCommit={setMaxDraft}
        />
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-base-content/40">
        <span>{formatCurrency(draft[0])}</span>
        <span>{formatCurrency(draft[1])}</span>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Button
          size="sm"
          variant={isDirty ? "primary" : "outline"}
          fullWidth
          disabled={!isDirty}
          onClick={() => onApply(draft)}
        >
          Áp dụng lọc giá
        </Button>

        <Button
          size="sm"
          variant="ghost"
          fullWidth
          leftIcon={<RotateCcw size={14} />}
          disabled={isDefault}
          onClick={handleReset}
        >
          Đặt lại
        </Button>
      </div>
    </div>
  );
}
