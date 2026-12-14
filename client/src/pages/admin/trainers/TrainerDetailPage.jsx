import { ArrowLeft, Pencil } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";
import {
  useAdminTrainer,
  useToggleTrainerStatus,
} from "@/hooks/admin/useAdminTrainers";

import TrainerAvailabilityCard from "./components/TrainerAvailabilityCard";
import TrainerOverviewCard from "./components/TrainerOverviewCard";
import {
  TrainerBioCard,
  TrainerInfoCard,
} from "./components/TrainerProfileCards";
import TrainerStatsCard from "./components/TrainerStatsCard";
import TrainerUpcomingCard from "./components/TrainerUpcomingCard";

function PageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-box bg-base-200" />
        <div className="h-64 animate-pulse rounded-box bg-base-200" />
        <div className="h-72 animate-pulse rounded-box bg-base-200" />
      </div>
      <div className="h-96 animate-pulse rounded-box bg-base-200" />
    </div>
  );
}

function TrainerDetailContent({ id }) {
  const location = useLocation();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/trainers";
  const editTo = `/admin/trainers/${id}/edit`;
  const editState = { backTo };

  const { data: trainer, isLoading, isError, refetch } = useAdminTrainer(id);
  const { toggle, isPending } = useToggleTrainerStatus();

  const back = (
    <Link
      to={backTo}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Danh sách huấn luyện viên
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {back}
        <PageSkeleton />
      </>
    );
  }

  if (isError || !trainer) {
    return (
      <>
        {back}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy huấn luyện viên hoặc không tải được thông tin.
          </p>
          <Button
            size="sm"
            variant="ghost"
            fullWidth={false}
            onClick={() => refetch()}
          >
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      {back}

      <AdminPageHeader
        title={trainer.fullName}
        description="Hồ sơ huấn luyện viên, giờ rảnh và lịch dạy sắp tới."
        adminOnly
        actions={
          <>
            <Switch
              label="Tài khoản hoạt động"
              checked={trainer.isActive}
              onChange={() => toggle(trainer)}
              disabled={isPending}
              className="mr-2 self-center"
            />
            <Button
              size="sm"
              fullWidth={false}
              to={editTo}
              state={editState}
              leftIcon={<Pencil size={14} />}
            >
              Chỉnh sửa
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <TrainerOverviewCard trainer={trainer} />
          <TrainerInfoCard trainer={trainer} />
          <TrainerBioCard
            trainer={trainer}
            editTo={editTo}
            editState={editState}
          />
          <TrainerAvailabilityCard
            availability={trainer.availability}
            weeklyHours={trainer.stats.weeklyAvailableHours}
          />
          <TrainerUpcomingCard
            sessions={trainer.upcomingSessions}
            total={trainer.stats.upcomingSessions}
          />
        </div>

        <div className="lg:sticky lg:top-6">
          <TrainerStatsCard stats={trainer.stats} />
        </div>
      </div>
    </>
  );
}

// key={id}: đổi sang PT khác thì dựng lại toàn bộ.
export default function TrainerDetailPage() {
  const { id } = useParams();
  return <TrainerDetailContent key={id} id={id} />;
}
