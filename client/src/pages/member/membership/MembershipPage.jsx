import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { History, Receipt, Sparkles } from "lucide-react";

import Button from "@/components/ui/Button";
import DashboardCard, {
  CardEmpty,
} from "@/components/account/DashboardCard";

import { useAvailablePlans, useMyMemberships } from "@/hooks/useMemberships";

import {
  pickCurrentMembership,
  pickUpcomingMemberships,
} from "@/utils/membershipDates";

import CurrentMembershipCard from "./components/CurrentMembershipCard";
import MembershipHistoryTable from "./components/MembershipHistoryTable";
import PlanPicker from "./components/PlanPicker";
import PaymentHistory from "./components/PaymentHistory";

// Chỉ gói đang hoạt động hoặc đã hết hạn mới được gia hạn.
const RENEWABLE = ["Active", "Expired"];

export default function MembershipPage() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);

  const {
    data: memberships = [],
    isLoading,
    isError,
    refetch,
  } = useMyMemberships();

  const { data: plans = [] } = useAvailablePlans();

  const current = useMemo(
    () => pickCurrentMembership(memberships),
    [memberships],
  );

  // Gói đã thanh toán nhưng chưa bắt đầu (nối tiếp gói hiện tại).
  const upcoming = useMemo(
    () => pickUpcomingMemberships(memberships, current),
    [memberships, current],
  );

  const history = useMemo(
    () =>
      [...memberships].sort(
        (a, b) => new Date(b.startDate) - new Date(a.startDate),
      ),
    [memberships],
  );

  const paymentsMembershipId = selectedId ?? current?.id;

  const canRenew = Boolean(current) && RENEWABLE.includes(current.status);

  // Chuyển đến trang thanh toán của gói được chọn.
  // Route thật là /checkout/membership/:planId (nằm ngoài /dashboard); đường dẫn cũ dẫn tới trang 404.
  const goCheckout = (planId) => {
    navigate(`/checkout/membership/${planId}`);
  };

  // Gia hạn gói hiện tại.
  const handleRenew = () => {
    if (!current || !canRenew) return;

    goCheckout(current.planId);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-64 animate-pulse rounded-box bg-base-200" />
        <div className="h-48 animate-pulse rounded-box bg-base-200" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 p-10 text-center">
        <p className="text-sm text-error">Không tải được dữ liệu gói tập.</p>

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
    );
  }

  return (
    <div className="space-y-6">
      {/* Tiêu đề */}
      <div>
        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Tập luyện
        </p>

        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Gói tập của tôi
        </h1>

        <p className="mt-2 text-sm text-base-content/60">
          Theo dõi gói tập hiện tại, gia hạn và xem lịch sử thanh toán.
        </p>
      </div>

      {/* Gói hiện tại */}
      {current ? (
        <CurrentMembershipCard
          membership={current}
          upcoming={upcoming}
          canRenew={canRenew}
          onRenew={handleRenew}
        />
      ) : (
        <DashboardCard title="Gói hiện tại" icon={Sparkles}>
          <CardEmpty
            icon={Sparkles}
            text="Bạn chưa có gói tập nào. Chọn một gói bên dưới để bắt đầu."
          />
        </DashboardCard>
      )}

      {/* Danh sách gói có thể đăng ký */}
      {plans.length > 0 && (
        <DashboardCard
          title={current ? "Các gói khác" : "Chọn gói tập"}
          icon={Sparkles}
        >
          <PlanPicker
            plans={plans}
            currentPlanId={current?.status === "Active" ? current.planId : null}
            onSelect={(plan) => goCheckout(plan.id)}
          />
        </DashboardCard>
      )}

      {/* Lịch sử gói tập */}
      {history.length > 0 && (
        <DashboardCard title="Lịch sử gói tập" icon={History}>
          <MembershipHistoryTable
            items={history}
            selectedId={paymentsMembershipId}
            onSelect={setSelectedId}
          />
        </DashboardCard>
      )}

      {/* Lịch sử thanh toán */}
      <DashboardCard title="Lịch sử thanh toán" icon={Receipt}>
        <PaymentHistory membershipId={paymentsMembershipId} />
      </DashboardCard>
    </div>
  );
}
