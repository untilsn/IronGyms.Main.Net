import { AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";
import { ADMIN_ROLE_LABEL } from "@/utils/adminRoles";

// Hiện trong khung quản trị khi role không đủ quyền với mục này (vd Staff vào trang chỉ-Admin).
export default function AdminForbiddenPage() {
  const role = useAuthStore((state) => state.user?.role);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-box border border-warning/30 bg-warning/10 text-warning">
        <AlertTriangle size={24} />
      </span>
      <h1 className="heading-vn mt-6 font-display text-2xl font-bold tracking-wide uppercase">
        Không đủ quyền truy cập
      </h1>
      <p className="mt-2 text-sm text-base-content/55">
        Mục này chỉ dành cho Admin. Tài khoản của bạn đang là{" "}
        {ADMIN_ROLE_LABEL[role] ?? role}. Hãy liên hệ Admin nếu bạn cần dùng.
      </p>
      <Button
        to="/admin"
        variant="outline"
        size="sm"
        className="mt-6 rounded-lg"
      >
        Về tổng quan
      </Button>
    </div>
  );
}
