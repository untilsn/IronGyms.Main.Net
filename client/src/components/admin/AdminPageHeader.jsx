// Tiêu đề trang quản trị. adminOnly: gắn nhãn "Chỉ Admin" để Staff (nếu lỡ vào) hiểu vì sao trang này bị hạn chế.
export default function AdminPageHeader({
  title,
  description,
  adminOnly = false,
  actions,
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-base-content/10 pb-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="heading-vn font-display text-2xl font-bold tracking-wide uppercase md:text-3xl">
            {title}
          </h1>
          {adminOnly && (
            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              Chỉ Admin
            </span>
          )}
        </div>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-base-content/55">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
