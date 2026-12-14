import { useMemo, useState } from "react";
import { CalendarCheck, CalendarPlus } from "lucide-react";

import Button from "@/components/ui/Button";
import DashboardCard from "@/components/account/DashboardCard";
import { useCancelSchedule, useMyPtQuota, useMySchedules } from "@/hooks/useSchedules";
import { cn } from "@/utils/cn";

import CancelScheduleDialog from "./components/CancelScheduleDialog";
import PtQuotaCard from "./components/PtQuotaCard";
import ScheduleList from "./components/ScheduleList";

const tabClass = (active) =>
  cn(
    "shrink-0 rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-primary/40",
    active
      ? "border-primary bg-primary/10 text-primary"
      : "border-base-content/15 text-base-content/70 hover:border-base-content/30",
  );

// Sắp tới = đã đặt và CHƯA kết thúc (buổi đang diễn ra vẫn nằm ở đây nhưng không còn nút huỷ).
// Đã qua = mọi buổi còn lại: hoàn thành, đã huỷ, vắng mặt, hoặc đã kết thúc nhưng chờ xác nhận.
function splitSchedules(schedules) {
  const now = Date.now();
  const upcoming = [];
  const past = [];

  for (const s of schedules) {
    if (s.status === "Booked" && new Date(s.endTime) >= now) upcoming.push(s);
    else past.push(s);
  }

  upcoming.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  past.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
  return { upcoming, past };
}

export default function SchedulePage() {
  const [tab, setTab] = useState("upcoming");
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data: schedules = [], isLoading, isError, refetch } = useMySchedules();
  const { data: quota = [], isLoading: quotaLoading } = useMyPtQuota();
  const cancelSchedule = useCancelSchedule();

  const { upcoming, past } = useMemo(
    () => splitSchedules(schedules),
    [schedules],
  );

  const handleConfirmCancel = (reason) => {
    cancelSchedule.mutate(
      { id: cancelTarget.id, reason },
      { onSuccess: () => setCancelTarget(null) },
    );
  };

  return (
    <div className="space-y-6">
      {/* Tiêu đề */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
            Tập luyện
          </p>
          <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
            Lịch tập PT
          </h1>
          <p className="mt-2 text-sm text-base-content/60">
            Đặt buổi tập với huấn luyện viên, theo dõi và huỷ lịch của bạn.
          </p>
        </div>

        <Button
          to="/dashboard/schedule/book"
          fullWidth={false}
          leftIcon={<CalendarPlus size={16} />}
          className="rounded-lg"
        >
          Đặt lịch PT
        </Button>
      </div>

      <PtQuotaCard quota={quota} loading={quotaLoading} />

      <DashboardCard title="Lịch của tôi" icon={CalendarCheck}>
        <div role="tablist" aria-label="Lọc lịch" className="mb-5 flex gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "upcoming"}
            onClick={() => setTab("upcoming")}
            className={tabClass(tab === "upcoming")}
          >
            Sắp tới ({upcoming.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "past"}
            onClick={() => setTab("past")}
            className={tabClass(tab === "past")}
          >
            Đã qua ({past.length})
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-24 animate-pulse rounded-box bg-base-300" />
            <div className="h-24 animate-pulse rounded-box bg-base-300" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-error">Không tải được lịch tập.</p>
            <Button
              size="sm"
              variant="outline"
              fullWidth={false}
              onClick={() => refetch()}
              className="rounded-lg"
            >
              Thử lại
            </Button>
          </div>
        ) : tab === "upcoming" ? (
          <ScheduleList
            items={upcoming}
            emptyText="Bạn chưa có buổi tập PT nào sắp tới."
            showBookCta
            onCancel={setCancelTarget}
          />
        ) : (
          <ScheduleList
            items={past}
            emptyText="Chưa có buổi tập nào đã qua."
            onCancel={setCancelTarget}
          />
        )}
      </DashboardCard>

      <CancelScheduleDialog
        schedule={cancelTarget}
        onClose={() => setCancelTarget(null)}
        isSubmitting={cancelSchedule.isPending}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
