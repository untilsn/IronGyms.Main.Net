import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/utils/cn";
import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { getAccountNav } from "./accountNav";

const tabClass = ({ isActive }) =>
  cn(
    "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-primary/40",
    isActive
      ? "border-primary bg-primary/10 text-primary"
      : "border-base-content/15 text-base-content/70 hover:border-base-content/30",
  );

export default function AccountMobileTabs() {
  const role = useAuthStore((s) => s.user?.role);
  const { pathname } = useLocation();
  const listRef = useRef(null);
  const items = getAccountNav(role);

  // NavLink tự gắn aria-current="page" cho tab đang active -> cuộn nó vào giữa khung
  // mỗi khi đổi trang, tránh tab đang chọn nằm khuất ngoài mép màn hình.
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [pathname]);

  return (
    // sticky top-16: dính ngay dưới navbar. -mx + px bù lại padding của .wrapper để thanh tab tràn hết chiều ngang.
    <nav
      aria-label="Menu tài khoản"
      className="sticky top-16 z-30 -mx-4 mb-6 border-b border-base-300 bg-base-100/90 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8 lg:hidden"
    >
      <ul
        ref={listRef}
        className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map(({ label, to, icon: Icon, end }) => (
          <li key={to} className="shrink-0">
            <NavLink to={to} end={end} className={tabClass}>
              <Icon size={14} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
