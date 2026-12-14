import { useCallback, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu as MenuIcon,
} from "lucide-react";

import AdminRoleBadge from "@/components/admin/AdminRoleBadge";
import Avatar from "@/components/ui/Avatar";
import Drawer from "@/components/ui/Drawer";
import Dropdown from "@/components/ui/Dropdown";
import { useLogout } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/useAuthStore";
import { ADMIN_ROLE_LABEL } from "@/utils/adminRoles";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/getImageUrl";

import AdminBrand from "./AdminBrand";
import AdminNavList from "./AdminNavList";
import { getAdminNavGroups, getAdminPageMeta } from "./adminNav";

const menuItemClass =
  "flex w-full items-center gap-3 rounded-field px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-base-300 focus-visible:bg-base-300";

function Breadcrumb({ pathname }) {
  const meta = getAdminPageMeta(pathname);

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-base-content/50">
        <li className="shrink-0">Quản trị</li>
        {meta?.group.title && (
          <li className="hidden shrink-0 items-center gap-1.5 sm:flex">
            <ChevronRight size={14} aria-hidden="true" />
            {meta.group.title}
          </li>
        )}
        {meta && (
          <li
            aria-current="page"
            className="flex min-w-0 items-center gap-1.5 font-medium text-base-content"
          >
            <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-base-content/50" />
            <span className="truncate">{meta.item.label}</span>
          </li>
        )}
      </ol>
    </nav>
  );
}

function UserMenu({ user }) {
  const logout = useLogout();

  return (
    <Dropdown
      className="w-64"
      trigger={({ props, open }) => (
        <button
          {...props}
          className="flex cursor-pointer items-center gap-2 rounded-field py-1 pr-2 pl-1 outline-none transition-colors hover:bg-base-300 focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <Avatar src={getImageUrl(user?.avatarUrl)} name={user?.fullName} />
          <span className="hidden text-left sm:block">
            <span className="block max-w-36 truncate text-sm leading-tight font-medium">
              {user?.fullName ?? "Tài khoản"}
            </span>
            <span className="block text-[11px] leading-tight text-base-content/50">
              {ADMIN_ROLE_LABEL[user?.role] ?? user?.role}
            </span>
          </span>
          <ChevronDown
            size={14}
            className={cn(
              "text-base-content/50 transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div className="mb-2 border-b border-base-300 px-3 pt-1 pb-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold">{user?.fullName}</p>
              <AdminRoleBadge role={user?.role} />
            </div>
            {user?.email && (
              <p className="mt-0.5 truncate text-xs text-base-content/50">
                {user.email}
              </p>
            )}
          </div>

          <Link to="/" onClick={close} className={menuItemClass}>
            <ArrowUpRight size={16} />
            Xem website
          </Link>

          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className={cn(
              menuItemClass,
              "cursor-pointer text-error hover:bg-error/10 focus-visible:bg-error/10 disabled:opacity-60",
            )}
          >
            <LogOut size={16} />
            {logout.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
          </button>
        </>
      )}
    </Dropdown>
  );
}

export default function AdminTopbar() {
  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Drawer đăng ký listener theo onClose nên phải giữ tham chiếu ổn định.
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-base-content/10 bg-base-100 px-4 md:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label="Mở menu quản trị"
        className="-ml-1 cursor-pointer rounded-field p-2 text-base-content/70 outline-none transition-colors hover:bg-base-300 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 lg:hidden"
      >
        <MenuIcon size={20} />
      </button>

      <Breadcrumb pathname={pathname} />

      <div className="ml-auto flex items-center gap-1">
        <Link
          to="/"
          className="hidden items-center gap-1 rounded-field px-3 py-1.5 text-xs text-base-content/55 outline-none transition-colors hover:bg-base-300 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40 md:flex"
        >
          Xem website
          <ArrowUpRight size={12} />
        </Link>
        <UserMenu user={user} />
      </div>

      <Drawer open={drawerOpen} onClose={closeDrawer} header={<AdminBrand />}>
        <AdminNavList
          groups={getAdminNavGroups(user?.role)}
          onNavigate={closeDrawer}
        />
      </Drawer>
    </header>
  );
}
