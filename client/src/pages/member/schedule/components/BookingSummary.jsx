import { X } from "lucide-react";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import { cn } from "@/utils/cn";
import { formatSlotChip } from "@/utils/scheduleTime";

// Thanh tóm tắt dính đáy: chỉ hiện khi đã chọn ít nhất 1 buổi.
export default function BookingSummary({
  selected,
  remaining,
  notes,
  onNotesChange,
  onRemove,
  onClear,
  onSubmit,
  isSubmitting,
}) {
  const count = selected.length;
  const after = remaining - count;

  return (
    <section
      id="booking-summary"
      aria-label="Tóm tắt đặt lịch"
      className="sticky bottom-4 z-20 rounded-box border border-primary/40 bg-base-200/95 p-5 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-lg font-bold tracking-wide uppercase">
          Đã chọn {count} buổi
        </p>
        <p
          className={cn(
            "text-xs",
            after <= 0 ? "text-warning" : "text-base-content/50",
          )}
        >
          Sau khi đặt bạn còn {Math.max(0, after)} buổi PT
        </p>
      </div>

      <ul className="mt-3 flex max-h-24 flex-wrap gap-2 overflow-y-auto">
        {selected.map((iso) => (
          <li
            key={iso}
            className="flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pr-1.5 pl-3 text-xs font-medium text-primary"
          >
            {formatSlotChip(iso)}
            <button
              type="button"
              aria-label={`Bỏ chọn ${formatSlotChip(iso)}`}
              onClick={() => onRemove(iso)}
              className="cursor-pointer rounded-full p-0.5 transition-colors hover:bg-primary/20"
            >
              <X size={12} />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <Textarea
          label="Ghi chú cho PT (không bắt buộc)"
          labelClassName="mb-1.5 block text-xs text-base-content/60"
          rows={2}
          maxLength={500}
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Vd: Muốn tập tập trung phần chân"
        />
      </div>

      <div className="mt-4 flex gap-3">
        <Button
          variant="outline"
          fullWidth={false}
          disabled={isSubmitting}
          onClick={onClear}
          className="rounded-lg"
        >
          Bỏ chọn hết
        </Button>
        <Button
          fullWidth
          loading={isSubmitting}
          onClick={onSubmit}
          className="rounded-lg"
        >
          Xác nhận đặt {count} buổi
        </Button>
      </div>
    </section>
  );
}
