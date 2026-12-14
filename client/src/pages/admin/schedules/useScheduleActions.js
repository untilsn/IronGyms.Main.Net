import { useState } from "react";

import { useConfirm } from "@/hooks/useConfirm";
import {
  useAdminCancelSchedule,
  useAdminCompleteSchedule,
  useAdminNoShowSchedule,
} from "@/hooks/admin/useAdminSchedules";
import { formatTimeRange, formatDayLong, toVnDateKey } from "@/utils/scheduleTime";

const describe = (s) =>
  `${formatTimeRange(s.startTime, s.endTime)} ${formatDayLong(toVnDateKey(s.startTime))} - ${s.memberName} với PT ${s.trainerName}`;

// Thao tác trên một buổi tập, dùng chung cho bảng và hộp chi tiết.
// Huỷ cần chọn hoàn/mất buổi + lý do nên mở dialog riêng (cancelTarget); hai thao tác còn lại chỉ cần xác nhận.
export function useScheduleActions() {
  const confirm = useConfirm();
  const complete = useAdminCompleteSchedule();
  const noShow = useAdminNoShowSchedule();
  const cancel = useAdminCancelSchedule();
  const [cancelTarget, setCancelTarget] = useState(null);

  const askComplete = async (s) => {
    const ok = await confirm({
      title: "Đánh dấu đã tập xong?",
      description: `${describe(s)}. Buổi này được tính là đã dùng.`,
      confirmText: "Hoàn thành",
      variant: "primary",
    });
    if (ok) complete.mutate(s.id);
  };

  const askNoShow = async (s) => {
    const ok = await confirm({
      title: "Đánh dấu hội viên vắng mặt?",
      description: `${describe(s)}. Hội viên sẽ MẤT buổi này và không hoàn tác được.`,
      confirmText: "Vắng mặt",
      variant: "danger",
    });
    if (ok) noShow.mutate(s.id);
  };

  const submitCancel = ({ reason, refund }) => {
    if (!cancelTarget) return;
    cancel.mutate(
      { id: cancelTarget.id, reason, refund },
      { onSuccess: () => setCancelTarget(null) },
    );
  };

  return {
    askComplete,
    askNoShow,
    askCancel: setCancelTarget,
    cancelTarget,
    closeCancel: () => setCancelTarget(null),
    submitCancel,
    cancelling: cancel.isPending,
    busy: complete.isPending || noShow.isPending || cancel.isPending,
  };
}
