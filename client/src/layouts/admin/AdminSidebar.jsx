import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useAdminUiStore } from "@/store/useAdminUiStore";
import { cn } from "@/utils/cn";
import AdminBrand from "./AdminBrand";
import AdminNavList from "./AdminNavList";
import { getAdminNavGroups } from "./adminNav";

// Sidebar desktop: dính cố định theo chiều cao màn hình, thu gọn được thành thanh biểu tượng (trạng thái
// được nhớ qua lần tải sau). Mobile dùng Drawer trong AdminTopbar.
export default function AdminSidebar() {
  const role = useAuthStore((state) => state.user?.role);
  const collapsed = useAdminUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useAdminUiStore((state) => state.toggleSidebar);

  const groups = getAdminNavGroups(role);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-base-content/10 bg-base-50 transition-[width] duration-200 lg:flex",
        collapsed ? "w-[4.5rem]" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-base-content/10",
          collapsed ? "justify-center" : "px-5",
        )}
      >
        <AdminBrand collapsed={collapsed} />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <AdminNavList groups={groups} collapsed={collapsed} />
      </div>

      <div className="shrink-0 border-t border-base-content/10 p-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
          aria-pressed={collapsed}
          className={cn(
            "flex cursor-pointer items-center rounded-field text-xs font-medium text-base-content/50 outline-none transition-colors hover:bg-base-content/5 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40",
            collapsed ? "mx-auto size-10 justify-center" : "w-full gap-2 px-3 py-2",
          )}
        >
          {collapsed ? (
            <ChevronRight size={16} />
          ) : (
            <>
              <ChevronLeft size={16} />
              Thu gọn
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
