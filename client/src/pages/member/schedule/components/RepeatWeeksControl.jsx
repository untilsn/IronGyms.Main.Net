import { Repeat } from "lucide-react";
import Button from "@/components/ui/Button";
import { SCHEDULE_RULES } from "@/utils/scheduleTime";

// Đặt "lịch cố định" (vd Thứ 2-4-6 lúc 7h trong 4 tuần) chỉ là tiện ích ở FE: sinh thêm các buổi lẻ
// cùng thứ, cùng giờ ở các tuần tiếp theo. Mỗi buổi vẫn là một lượt đặt độc lập ở backend.
export default function RepeatWeeksControl({ disabled, loading, onRepeat }) {
  const options = Array.from(
    { length: SCHEDULE_RULES.maxRepeatWeeks },
    (_, i) => i + 1,
  );

  return (
    <div className="mt-6 rounded-field border border-base-content/10 bg-base-100/40 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Repeat size={14} className="text-primary" />
        Lặp lại hàng tuần
      </p>
      <p className="mt-1 text-xs text-base-content/50">
        Giữ nguyên các khung giờ bạn đã chọn trong tuần đang xem cho những tuần
        tiếp theo. Chỉ các giờ còn trống mới được thêm vào.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((weeks) => (
          <Button
            key={weeks}
            variant="outline"
            size="xs"
            fullWidth={false}
            disabled={disabled || loading}
            onClick={() => onRepeat(weeks)}
            className="rounded-md"
          >
            +{weeks} tuần
          </Button>
        ))}
      </div>

      {disabled && (
        <p className="mt-2 text-[11px] text-base-content/40">
          Hãy chọn ít nhất 1 khung giờ trong tuần đang xem để lặp lại.
        </p>
      )}
    </div>
  );
}
