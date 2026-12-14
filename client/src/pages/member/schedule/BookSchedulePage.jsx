import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Dumbbell, Users } from "lucide-react";

import Button from "@/components/ui/Button";
import DashboardCard, {
  CardEmpty,
} from "@/components/account/DashboardCard";

import { useTrainers, trainerSlotsQuery } from "@/hooks/useTrainers";
import { useBookSchedules, useMyPtQuota } from "@/hooks/useSchedules";
import { notify } from "@/utils/toast";
import {
  addDays,
  addWeeksIso,
  diffDays,
  SCHEDULE_RULES,
  startOfWeek,
  todayVnKey,
  toIso,
  weekStartOfIso,
} from "@/utils/scheduleTime";

import BookingResultDialog from "./components/BookingResultDialog";
import BookingSummary from "./components/BookingSummary";
import RepeatWeeksControl from "./components/RepeatWeeksControl";
import TrainerPicker from "./components/TrainerPicker";
import WeekSlotPicker from "./components/WeekSlotPicker";

export default function BookSchedulePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Cho phép deep link: /dashboard/schedule/book?trainerId=<id> chọn sẵn PT.
  const [searchParams] = useSearchParams();

  const [pickedTrainerId, setPickedTrainerId] = useState(
    searchParams.get("trainerId"),
  );
  const [weekStart, setWeekStart] = useState(() => startOfWeek(todayVnKey()));
  // Lựa chọn giữ qua các tuần (Set các mốc ISO UTC) nên member đặt được các buổi rời nhau ở nhiều tuần.
  const [selected, setSelected] = useState(() => new Set());
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState(null);
  const [isRepeating, setIsRepeating] = useState(false);

  const {
    data: trainers = [],
    isLoading: trainersLoading,
    isError: trainersError,
    refetch: refetchTrainers,
  } = useTrainers();
  const { data: quota = [], isLoading: quotaLoading } = useMyPtQuota();
  const book = useBookSchedules();

  // trainerId lấy từ URL có thể trỏ tới PT không tồn tại / đã bị khoá: chỉ nhận khi có trong danh sách PT đang hoạt động.
  const trainerId = trainers.some((t) => t.id === pickedTrainerId)
    ? pickedTrainerId
    : null;

  const remaining = useMemo(
    () => quota.reduce((sum, q) => sum + q.remaining, 0),
    [quota],
  );

  const selectedList = useMemo(() => [...selected].sort(), [selected]);

  // Số buổi đã chọn trong tuần đang xem - điều kiện để bật nút "Lặp lại".
  const selectedInWeek = useMemo(
    () => selectedList.filter((iso) => weekStartOfIso(iso) === weekStart),
    [selectedList, weekStart],
  );

  const handleSelectTrainer = (id) => {
    if (id === trainerId) return;
    setPickedTrainerId(id);
    // Slot thuộc về từng PT nên đổi PT thì lựa chọn cũ không còn nghĩa.
    setSelected(new Set());
  };

  const toggleSlot = (iso) => {
    if (!selected.has(iso) && selected.size >= remaining) {
      notify.error(`Bạn chỉ còn ${remaining} buổi PT để đặt`);
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(iso)) next.delete(iso);
      else next.add(iso);
      return next;
    });
  };

  const removeSlot = (iso) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(iso);
      return next;
    });

  // Sinh buổi lặp: với mỗi tuần tiếp theo, nạp slot của tuần đó (dùng chung cache với lưới) rồi chỉ thêm
  // những giờ thực sự còn trống. Bỏ qua phần không đặt được thay vì để backend báo lỗi từng buổi.
  const handleRepeat = async (weeks) => {
    if (selectedInWeek.length === 0) return;

    setIsRepeating(true);
    try {
      const next = new Set(selected);
      let added = 0;
      let skipped = 0;
      const today = todayVnKey();

      for (let k = 1; k <= weeks; k++) {
        const targetWeek = addDays(weekStart, 7 * k);

        if (diffDays(targetWeek, today) > SCHEDULE_RULES.maxDaysAhead) {
          skipped += selectedInWeek.length;
          continue;
        }

        const slots = await queryClient.fetchQuery(
          trainerSlotsQuery(trainerId, targetWeek, addDays(targetWeek, 6)),
        );
        const free = new Set(
          slots.filter((s) => s.isAvailable).map((s) => toIso(s.startTime)),
        );

        for (const iso of selectedInWeek) {
          const target = addWeeksIso(iso, k);
          if (next.has(target)) continue;

          if (free.has(target) && next.size < remaining) {
            next.add(target);
            added++;
          } else {
            skipped++;
          }
        }
      }

      setSelected(next);

      if (added === 0) {
        notify.error("Không có khung giờ nào còn trống để lặp lại");
      } else {
        notify.success(
          skipped > 0
            ? `Đã thêm ${added} buổi, bỏ qua ${skipped} buổi (hết chỗ, PT nghỉ, quá hạn đặt hoặc hết số buổi)`
            : `Đã thêm ${added} buổi vào lịch`,
        );
      }
    } catch (error) {
      notify.apiError(error, "Không tải được lịch của các tuần tiếp theo");
    } finally {
      setIsRepeating(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await book.mutateAsync({
        trainerId,
        starts: selectedList,
        notes: notes.trim() || null,
      });
      const { created, failed } = res.data;

      // Đặt trọn vẹn thì sang thẳng trang lịch; còn lại hiện chi tiết buổi nào lỗi vì sao.
      if (created.length > 0 && failed.length === 0) {
        notify.success(res.message);
        navigate("/dashboard/schedule");
        return;
      }

      setResult({ message: res.message, created, failed });
      setSelected(new Set());
    } catch {
      // Lỗi chung (vd chưa có gói PT) đã được toast trong onError của hook.
    }
  };

  const renderBody = () => {
    if (quotaLoading) {
      return (
        <>
          <div className="h-40 animate-pulse rounded-box bg-base-200" />
          <div className="h-64 animate-pulse rounded-box bg-base-200" />
        </>
      );
    }

    // Chưa có gói PT còn hiệu lực, hoặc đã dùng hết buổi: chặn từ đầu thay vì để chọn xong mới báo lỗi.
    if (quota.length === 0 || remaining === 0) {
      return (
        <DashboardCard title="Chưa thể đặt lịch" icon={Dumbbell}>
          <CardEmpty
            icon={Dumbbell}
            text={
              quota.length === 0
                ? "Bạn cần có gói tập kèm PT đang hoạt động để đặt lịch."
                : "Bạn đã dùng hết số buổi PT. Gia hạn hoặc mua gói mới để đặt thêm."
            }
            action={
              <Button
                to="/dashboard/membership"
                size="sm"
                fullWidth={false}
                className="rounded-lg"
              >
                Xem gói tập
              </Button>
            }
          />
        </DashboardCard>
      );
    }

    return (
      <>
        <DashboardCard title="1. Chọn huấn luyện viên" icon={Users}>
          <TrainerPicker
            trainers={trainers}
            selectedId={trainerId}
            loading={trainersLoading}
            isError={trainersError}
            onSelect={handleSelectTrainer}
            onRetry={refetchTrainers}
          />
        </DashboardCard>

        {trainerId && (
          <DashboardCard title="2. Chọn giờ tập" icon={CalendarDays}>
            <WeekSlotPicker
              trainerId={trainerId}
              trainer={trainers.find((t) => t.id === trainerId)}
              remaining={remaining}
              weekStart={weekStart}
              onWeekChange={setWeekStart}
              selected={selected}
              onToggle={toggleSlot}
            />
            <RepeatWeeksControl
              disabled={selectedInWeek.length === 0}
              loading={isRepeating}
              onRepeat={handleRepeat}
            />
          </DashboardCard>
        )}

        {selectedList.length > 0 && (
          <BookingSummary
            selected={selectedList}
            remaining={remaining}
            notes={notes}
            onNotesChange={setNotes}
            onRemove={removeSlot}
            onClear={() => setSelected(new Set())}
            onSubmit={handleSubmit}
            isSubmitting={book.isPending}
          />
        )}
      </>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/dashboard/schedule"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-base-content/50 transition-colors hover:text-primary"
        >
          <ArrowLeft size={12} />
          Lịch tập của tôi
        </Link>

        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Tập luyện
        </p>
        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Đặt lịch PT
        </h1>
        <p className="mt-2 text-sm text-base-content/60">
          Chọn huấn luyện viên và các khung giờ bạn muốn tập. Bạn có thể chọn
          nhiều buổi ở nhiều tuần cùng lúc.
          {!quotaLoading && quota.length > 0 && (
            <>
              {" "}
              Bạn còn{" "}
              <strong className="text-primary">{remaining} buổi PT</strong>.
            </>
          )}
        </p>
      </div>

      {renderBody()}

      <BookingResultDialog
        result={result}
        onClose={() => setResult(null)}
        onViewSchedule={() => navigate("/dashboard/schedule")}
      />
    </div>
  );
}
