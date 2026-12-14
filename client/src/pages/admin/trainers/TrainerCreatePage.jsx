import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { useCreateTrainer } from "@/hooks/admin/useAdminTrainers";

import TrainerForm from "./components/TrainerForm";

// Trang con /admin/trainers/new (thay cho Drawer).
export default function TrainerCreatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Huỷ/Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/trainers";

  const create = useCreateTrainer();

  const handleSubmit = (payload) =>
    create.mutate(payload, {
      onSuccess: (result) => {
        // Tạo xong mở luôn trang chi tiết để admin kiểm tra lại.
        const id = result?.data?.id;
        navigate(id ? `/admin/trainers/${id}` : backTo, {
          replace: true,
          state: { backTo },
        });
      },
    });

  return (
    <>
      <Link
        to={backTo}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
      >
        <ArrowLeft size={16} /> Danh sách huấn luyện viên
      </Link>

      <AdminPageHeader
        title="Thêm huấn luyện viên"
        description="Tạo tài khoản đăng nhập cho PT, rồi điền chuyên môn và giới thiệu. PT tự đặt giờ rảnh sau khi đăng nhập."
        adminOnly
      />

      <TrainerForm
        submitLabel="Tạo tài khoản PT"
        submitting={create.isPending}
        cancelTo={backTo}
        onSubmit={handleSubmit}
      />
    </>
  );
}
