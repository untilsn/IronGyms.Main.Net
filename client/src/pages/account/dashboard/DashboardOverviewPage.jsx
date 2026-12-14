import { useAuthStore } from "@/store/useAuthStore";
import { useMemberSummary } from "@/hooks/useDashboard";
import Button from "@/components/ui/Button";
import WelcomeCard from "./components/WelcomeCard";
import QuickActionsGrid from "./components/QuickActionsGrid";
import MembershipStatusCard from "./components/MembershipStatusCard";
import RecentCheckinsCard from "./components/RecentCheckinsCard";
import RecentOrdersCard from "./components/RecentOrdersCard";

const CardSkeleton = () => (
  <div className="h-56 animate-pulse rounded-box bg-base-200" />
);

export default function DashboardOverviewPage() {
  const user = useAuthStore((s) => s.user);
  const isMember = user?.role === "Member";

  const {
    data: summary,
    isLoading,
    isError,
    refetch,
  } = useMemberSummary({ enabled: isMember });

  return (
    <div className="space-y-6">
      {/* Banner và lối tắt hiện ngay, không chờ API: chỉ các số liệu bên trong mới có skeleton */}
      <WelcomeCard user={user} summary={summary} loading={isLoading} />
      <QuickActionsGrid role={user?.role} />

      {isMember && isError && (
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 p-8 text-center">
          <p className="text-sm text-error">
            Không tải được dữ liệu tổng quan.
          </p>
          <Button
            size="sm"
            variant="outline"
            fullWidth={false}
            onClick={() => refetch()}
            className="rounded-lg"
          >
            Thử lại
          </Button>
        </div>
      )}

      {isMember && !isError && (
        <div className="grid gap-6 lg:grid-cols-3">
          {isLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            <>
              <MembershipStatusCard membership={summary?.activeMembership} />
              <RecentCheckinsCard
                checkIns={summary?.recentCheckIns ?? []}
                viewAllTo="/dashboard/checkin/history"
              />
              <RecentOrdersCard orders={summary?.recentOrders ?? []} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
