import { NavLink } from "react-router-dom";
import { cn } from "@/utils/cn";

// Thanh nhấn bên trái của mục đang chọn vẽ bằng ::before (cùng ngôn ngữ với sidebar khu hội viên),
// nhưng hàng thấp hơn và chữ nhỏ hơn: khu quản trị ưu tiên mật độ.
const linkClass = (collapsed) => ({ isActive }) =>
  cn(
    "relative flex items-center rounded-field text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
    collapsed ? "size-10 justify-center" : "gap-3 px-3 py-2",
    isActive
      ? "bg-primary/10 text-primary before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
      : "text-base-content/65 hover:bg-base-content/5 hover:text-base-content",
  );

// Dùng chung cho sidebar desktop và drawer mobile.
export default function AdminNavList({ groups, collapsed = false, onNavigate }) {
  return (
    <nav aria-label="Menu quản trị" className="space-y-5">
      {groups.map((group) => (
        <div key={group.id}>
          {group.title &&
            (collapsed ? (
              <div
                role="separator"
                className="mx-auto mb-2 h-px w-6 bg-base-content/10"
              />
            ) : (
              <p className="px-3 pb-1.5 text-[10px] font-bold tracking-widest text-base-content/35 uppercase">
                {group.title}
              </p>
            ))}

          <ul
            className={cn("space-y-0.5", collapsed && "flex flex-col items-center")}
          >
            {group.items.map(({ label, to, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  className={linkClass(collapsed)}
                >
                  <Icon size={17} className="shrink-0" />
                  <span className={collapsed ? "sr-only" : "truncate"}>
                    {label}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
