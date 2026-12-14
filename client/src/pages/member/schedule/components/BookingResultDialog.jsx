import { CheckCircle2, XCircle } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { formatSlotChip } from "@/utils/scheduleTime";

// Hiện khi đặt chỉ được MỘT PHẦN (hoặc không buổi nào): liệt kê buổi nào lỗi và vì sao.
export default function BookingResultDialog({ result, onClose, onViewSchedule }) {
  const created = result?.created ?? [];
  const failed = result?.failed ?? [];

  return (
    <Modal
      open={Boolean(result)}
      onClose={onClose}
      title="Kết quả đặt lịch"
      className="max-w-lg"
    >
      <div className="space-y-5">
        <p className="flex items-center gap-2 text-sm font-semibold">
          {created.length > 0 ? (
            <CheckCircle2 size={18} className="text-success" />
          ) : (
            <XCircle size={18} className="text-error" />
          )}
          {result?.message}
        </p>

        {failed.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-base-content/50 uppercase">
              {failed.length} buổi không đặt được
            </p>
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {failed.map((f) => (
                <li
                  key={f.startTime}
                  className="rounded-field border border-error/20 bg-error/5 px-3 py-2 text-sm"
                >
                  <span className="font-medium">
                    {formatSlotChip(f.startTime)}
                  </span>
                  <span className="block text-xs text-base-content/60">
                    {f.reason}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="outline"
            fullWidth
            onClick={onClose}
            className="rounded-lg"
          >
            Chọn thêm giờ khác
          </Button>
          {created.length > 0 && (
            <Button fullWidth onClick={onViewSchedule} className="rounded-lg">
              Xem lịch của tôi
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
