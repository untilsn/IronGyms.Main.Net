import { cn } from "@/utils/cn";

// Khung thẻ dùng chung cho các trang chi tiết trong khu quản trị.
export default function AdminCard({
  title,
  icon: Icon,
  action,
  className,
  children,
}) {
  return (
    <section
      className={cn(
        "rounded-box border border-base-content/10 bg-base-200 p-6",
        className,
      )}
    >
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-sm font-bold tracking-widest text-primary uppercase">
            {Icon && <Icon size={16} />}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
