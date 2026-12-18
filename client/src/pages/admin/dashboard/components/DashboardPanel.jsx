import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/utils/cn";

// Khung thẻ của trang Tổng quan: tiêu đề nhỏ + liên kết "Xem tất cả" (chỉ hiện khi role vào được trang đích).
export default function DashboardPanel({
  title,
  to,
  linkLabel = "Xem tất cả",
  className,
  children,
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-box border border-base-content/10 bg-base-200",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-base-content/10 px-5 py-3">
        <h2 className="font-display text-xs font-bold tracking-widest uppercase">
          {title}
        </h2>
        {to && (
          <Link
            to={to}
            className="inline-flex items-center gap-0.5 text-xs font-medium text-base-content/50 transition-colors hover:text-primary"
          >
            {linkLabel}
            <ChevronRight size={14} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function PanelEmpty({ children }) {
  return (
    <p className="px-5 py-8 text-center text-sm text-base-content/45">
      {children}
    </p>
  );
}
