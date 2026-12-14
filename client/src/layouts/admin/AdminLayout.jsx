import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

// Khung khu quản trị: sidebar (desktop) + topbar + vùng nội dung. Các trang con được tải lười nên
// Suspense nằm ở đây - khung không bị chớp khi chuyển trang, chỉ vùng nội dung hiện skeleton.
export default function AdminLayout() {
  return (
    <div className="flex min-h-dvh bg-base-100">
      <a
        href="#admin-main"
        className="sr-only z-50 rounded-field bg-primary px-4 py-2 text-sm font-semibold text-primary-content focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Bỏ qua điều hướng
      </a>

      <AdminSidebar />

      {/* min-w-0: bảng rộng trong trang con cuộn trong khung của nó, không đẩy vỡ layout flex */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar />

        <main
          id="admin-main"
          className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto w-full max-w-[90rem]">
            <Suspense fallback={<AdminPageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
