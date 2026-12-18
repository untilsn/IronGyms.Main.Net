import { useMemo } from "react";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminPageSkeleton from "@/components/admin/AdminPageSkeleton";
import AdminStatTile from "@/components/admin/AdminStatTile";
import Button from "@/components/ui/Button";
import { useAdminDashboard } from "@/hooks/admin/useAdminDashboard";
import { getAdminNavGroups } from "@/layouts/admin/adminNav";
import { useAuthStore } from "@/store/useAuthStore";
import { formatCurrency } from "@/utils/formatCurrency";
import { VN_TZ } from "@/utils/scheduleTime";

import ExpiringMembershipsCard from "./dashboard/components/ExpiringMembershipsCard";
import LowStockCard from "./dashboard/components/LowStockCard";
import PlanDistributionCard from "./dashboard/components/PlanDistributionCard";
import RecentActivityCard from "./dashboard/components/RecentActivityCard";
import RevenueTrendCard from "./dashboard/components/RevenueTrendCard";
import TodaySchedulesCard from "./dashboard/components/TodaySchedulesCard";
import WorkQueueCard from "./dashboard/components/WorkQueueCard";
import { compareHint } from "./dashboard/components/dashboardUtils";

const todayFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: VN_TZ,
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;

  const { data, isLoading, isError, isFetching, refetch } = useAdminDashboard();

  // Chỉ hiện lối tắt / liên kết tới những trang mà role này thật sự vào được.
  const allowedPaths = useMemo(
    () =>
      new Set(
        getAdminNavGroups(role).flatMap((group) =>
          group.items.map((item) => item.to),
        ),
      ),
    [role],
  );
  const linkIf = (path) => (allowedPaths.has(path) ? path : undefined);

  const header = (
    <AdminPageHeader
      title="Tổng quan"
      description={`Xin chào${user?.fullName ? `, ${user.fullName}` : ""}. Đây là tình hình phòng tập hôm nay.`}
      actions={
        <div className="flex flex-wrap items-end gap-3">
          <p className="text-sm text-base-content/50 capitalize">
            {todayFormatter.format(new Date())}
          </p>
          <Button
            size="xs"
            variant="outline"
            fullWidth={false}
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Đang cập nhật…" : "Làm mới"}
          </Button>
        </div>
      }
    />
  );

  if (isLoading) return <AdminPageSkeleton />;

  if (isError || !data) {
    return (
      <>
        {header}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
          <p className="text-sm text-error">
            Không tải được số liệu tổng quan.
          </p>
          <Button
            size="sm"
            variant="ghost"
            fullWidth={false}
            onClick={() => refetch()}
          >
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  const { stats, queue, revenue } = data;
  const showRevenue = stats.revenueThisMonth != null;

  const revenueCompare = compareHint(
    stats.revenueThisMonth,
    stats.revenueLastMonth,
    "tháng trước",
  );
  const checkInDiff = stats.checkInsToday - stats.checkInsYesterday;

  return (
    <>
      {header}

      {/* Hàng số liệu */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatTile
          label="Hội viên đang hoạt động"
          value={stats.activeMembers.toLocaleString("vi-VN")}
          hint="Có gói Active còn hạn"
          tone="primary"
        />
        {showRevenue && (
          <AdminStatTile
            label="Doanh thu tháng này"
            value={formatCurrency(stats.revenueThisMonth)}
            hint={revenueCompare.hint ?? "Các giao dịch đã thành công"}
            tone="success"
            valueClassName="text-2xl"
          />
        )}
        <AdminStatTile
          label="Check-in hôm nay"
          value={stats.checkInsToday.toLocaleString("vi-VN")}
          hint={
            checkInDiff === 0
              ? `Bằng hôm qua (${stats.checkInsYesterday})`
              : `${checkInDiff > 0 ? "+" : "−"}${Math.abs(checkInDiff)} so với hôm qua (${stats.checkInsYesterday})`
          }
          tone="info"
        />
        <AdminStatTile
          label="Gói sắp hết hạn"
          value={stats.expiringSoon.toLocaleString("vi-VN")}
          hint="Trong 7 ngày tới"
          tone={stats.expiringSoon > 0 ? "warning" : "primary"}
        />
      </div>

      {/* Việc cần xử lý + biểu đồ doanh thu (Admin) / hoạt động (Staff) */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <WorkQueueCard queue={queue} allowedPaths={allowedPaths} />
        {revenue ? (
          <RevenueTrendCard revenue={revenue} />
        ) : (
          <RecentActivityCard items={data.recentActivity} />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {revenue && <RecentActivityCard items={data.recentActivity} />}
        <TodaySchedulesCard
          items={data.todaySchedules}
          to={linkIf("/admin/schedules")}
        />
        <ExpiringMembershipsCard
          items={data.expiringMemberships}
          to={linkIf("/admin/memberships")}
        />
        <PlanDistributionCard
          items={data.planDistribution}
          to={linkIf("/admin/membership-plans")}
        />
        <LowStockCard
          items={data.lowStockProducts}
          count={data.lowStockCount}
          threshold={data.lowStockThreshold}
          to={linkIf("/admin/products")}
          canOpen={allowedPaths.has("/admin/products")}
        />
      </div>
    </>
  );
}
