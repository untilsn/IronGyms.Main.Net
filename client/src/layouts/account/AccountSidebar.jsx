import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { useAuthStore } from "@/store/useAuthStore";
import { useLogout } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { getAccountGroups } from "./accountNav";

const ROLE_LABEL = { Member: "Hội viên", Trainer: "Huấn luyện viên" };

const rowBase =
  "group relative flex items-center gap-3 rounded-field px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40";

// Thanh nhấn bên trái của mục đang chọn vẽ bằng ::before, không cần thêm phần tử.
const linkClass = ({ isActive }) =>
  cn(
    rowBase,
    isActive
      ? "bg-primary/10 text-primary before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
      : "text-base-content/70 hover:bg-base-300 hover:text-base-content",
  );

export default function AccountSidebar() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const groups = getAccountGroups(user?.role);

  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      {/* top-24: chừa chiều cao navbar (h-16) + khoảng thở */}
      <div className="sticky top-24 space-y-4">
        <div className="flex items-center gap-3 rounded-box border border-base-content/10 bg-base-200 p-4">
          <Avatar
            src={user?.avatarUrl}
            name={user?.fullName}
            online
            className="size-12 text-lg"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-wide uppercase">
              {user?.fullName ?? "Người dùng"}
            </p>
            <p className="text-xs text-primary">
              {ROLE_LABEL[user?.role] ?? user?.role}
            </p>
          </div>
        </div>

        <nav
          aria-label="Menu tài khoản"
          className="space-y-5 rounded-box border border-base-content/10 bg-base-200 p-3"
        >
          {groups.map((group) => (
            <div key={group.id}>
              {group.title && (
                <p className="px-3 pb-1.5 text-[10px] font-bold tracking-widest text-base-content/40 uppercase">
                  {group.title}
                </p>
              )}

              <ul className="space-y-0.5">
                {group.items.map(({ label, to, icon: Icon, end, enabled }) => (
                  <li key={to}>
                    {enabled ? (
                      <NavLink to={to} end={end} className={linkClass}>
                        <Icon size={16} />
                        {label}
                      </NavLink>
                    ) : (
                      <span
                        aria-disabled="true"
                        className={cn(
                          rowBase,
                          "cursor-not-allowed text-base-content/30",
                        )}
                      >
                        <Icon size={16} />
                        {label}
                        <span className="ml-auto rounded-full bg-base-300 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-base-content/50 uppercase">
                          Sắp có
                        </span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div role="separator" className="h-px bg-base-content/10" />

          <button
            type="button"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
            className={cn(
              rowBase,
              "w-full cursor-pointer text-error hover:bg-error/10 focus-visible:ring-error/40 disabled:opacity-60",
            )}
          >
            <LogOut size={16} />
            {logout.isPending ? "Đang đăng xuất..." : "Đăng xuất"}
          </button>
        </nav>
      </div>
    </aside>
  );
}
