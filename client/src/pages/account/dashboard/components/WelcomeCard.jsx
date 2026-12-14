import { cn } from "@/utils/cn";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 14) return "Chào buổi trưa";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function StatChip({ label, value, loading, tone }) {
  return (
    <div className="min-w-[130px] rounded-field border border-base-content/10 bg-base-100/60 px-4 py-3 backdrop-blur-sm">
      <dt className="text-[11px] tracking-widest text-base-content/50 uppercase">
        {label}
      </dt>
      <dd className={cn("mt-0.5 font-display text-2xl font-black", tone)}>
        {loading ? (
          <span className="inline-block h-7 w-12 animate-pulse rounded bg-base-300" />
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export default function WelcomeCard({ user, summary, loading }) {
  // Tên người Việt: tên gọi là từ cuối ("Nguyễn Văn An" -> "An")
  const givenName = user?.fullName?.trim().split(/\s+/).pop() ?? "bạn";
  const isMember = user?.role === "Member";
  const daysLeft = summary?.activeMembership?.daysLeft;

  return (
    <section className="relative overflow-hidden rounded-box border border-base-content/10 bg-base-200 p-6 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/20 blur-3xl"
      />

      <div className="relative">
        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          {getGreeting()}
        </p>
        <h1 className="heading-vn font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Xin chào, <span className="text-gradient-primary">{givenName}</span>
        </h1>
        <p className="mt-2 max-w-md text-sm text-base-content/60">
          {isMember
            ? "Theo dõi gói tập, lịch sử check-in và đơn hàng của bạn tại đây."
            : "Quản lý thông tin tài khoản của bạn tại đây."}
        </p>

        {isMember && (
          <dl className="mt-6 flex flex-wrap gap-3">
            <StatChip
              label="Lượt check-in"
              value={summary?.totalCheckIns ?? 0}
              loading={loading}
            />
            <StatChip
              label="Gói tập"
              loading={loading}
              value={
                daysLeft == null
                  ? "Chưa có"
                  : daysLeft === 0
                    ? "Hết hạn hôm nay"
                    : `Còn ${daysLeft} ngày`
              }
              tone={
                daysLeft != null && daysLeft <= 7 ? "text-warning" : undefined
              }
            />
          </dl>
        )}
      </div>
    </section>
  );
}
