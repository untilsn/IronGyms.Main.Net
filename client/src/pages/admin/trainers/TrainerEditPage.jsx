import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import {
  useAdminTrainer,
  useUpdateTrainer,
} from "@/hooks/admin/useAdminTrainers";

import TrainerForm from "./components/TrainerForm";

// Trang con /admin/trainers/:id/edit (thay cho Drawer).
function TrainerEditContent({ id }) {
  const location = useLocation();
  const navigate = useNavigate();
  const backTo = location.state?.backTo; // địa chỉ danh sách (kèm bộ lọc) để chuyền tiếp
  const detailUrl = `/admin/trainers/${id}`;

  const { data: trainer, isLoading, isError, refetch } = useAdminTrainer(id);
  const update = useUpdateTrainer();

  const handleSubmit = (payload) =>
    update.mutate(
      { id, payload },
      {
        onSuccess: () =>
          navigate(detailUrl, { replace: true, state: { backTo } }),
      },
    );

  const back = (
    <Link
      to={detailUrl}
      state={{ backTo }}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Chi tiết huấn luyện viên
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {back}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
          <div className="h-96 animate-pulse rounded-box bg-base-200" />
        </div>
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
        title="Chỉnh sửa huấn luyện viên"
        description={trainer.fullName}
        adminOnly
      />
      {/* key theo lần cập nhật cuối: lưu xong hoặc dữ liệu đổi thì form dựng lại từ dữ liệu mới */}
      <TrainerForm
        key={trainer.updatedAt ?? "new"}
        trainer={trainer}
        submitLabel="Lưu thay đổi"
        submitting={update.isPending}
        cancelTo={detailUrl}
        cancelState={{ backTo }}
        onSubmit={handleSubmit}
      />
    </>
  );
}

// key={id}: đổi sang PT khác thì dựng lại toàn bộ.
export default function TrainerEditPage() {
  const { id } = useParams();
  return <TrainerEditContent key={id} id={id} />;
}
