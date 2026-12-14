import { Link } from "react-router-dom";
import AdminRoleBadge from "@/components/admin/AdminRoleBadge";
import { useAuthStore } from "@/store/useAuthStore";

// collapsed: sidebar thu gọn chỉ còn monogram "IG".
export default function AdminBrand({ collapsed = false }) {
  const role = useAuthStore((state) => state.user?.role);

  if (collapsed) {
    return (
      <Link
        to="/admin"
        aria-label="IronGyms - Tổng quan quản trị"
        className="flex size-9 items-center justify-center rounded-field border border-base-content/10 font-display text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        I<span className="text-primary">G</span>
      </Link>
    );
  }

  return (
    <Link
      to="/admin"
      className="flex items-center gap-2.5 rounded-field outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <span className="font-display text-xl font-bold tracking-tight uppercase">
        Iron<span className="text-primary">Gyms</span>
      </span>
      <AdminRoleBadge role={role} />
    </Link>
  );
}
