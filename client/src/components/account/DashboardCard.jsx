import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/utils/cn";

export default function DashboardCard({
  title,
  icon: Icon,
  viewAllTo,
  className,
  children,
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-box border border-base-content/10 bg-base-200",
        className,
      )}
    >
      <header className="flex items-center justify-between border-b border-base-content/10 px-5 py-4">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold tracking-widest uppercase">
          {Icon && <Icon size={16} className="text-primary" />}
          {title}
        </h2>
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className="flex items-center gap-1 text-xs text-base-content/50 transition-colors hover:text-primary"
          >
            Xem tất cả
            <ArrowUpRight size={12} />
          </Link>
        )}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

export function CardEmpty({ icon: Icon, text, action }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 py-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-base-300 text-base-content/30">
        <Icon size={20} />
      </span>
      <p className="max-w-[220px] text-sm text-base-content/50">{text}</p>
      {action}
    </div>
  );
}
