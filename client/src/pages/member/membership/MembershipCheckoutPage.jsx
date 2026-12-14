import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Info,
  Lock,
} from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import OptionCard from "@/components/ui/OptionCard";
import {
  useAvailablePlans,
  useMyMemberships,
  usePurchaseMembership,
} from "@/hooks/useMemberships";
import { useAuthStore } from "@/store/useAuthStore";
import { daysLeft, pickCurrentMembership } from "@/utils/membershipDates";
import { enrichPlans } from "@/utils/planPricing";
import { formatCurrency } from "@/utils/formatCurrency";
import { savePendingPayPal } from "@/utils/pendingPayPal";
import { notify } from "@/utils/toast";

const METHODS = [
  {
    id: "Cod",
    icon: Banknote,
    title: "Tiền mặt (COD)",
    desc: "Thanh toán tại quầy, nhân viên kích hoạt gói sau khi nhận tiền",
  },
  {
    id: "PayPal",
    icon: CreditCard,
    title: "PayPal",
    desc: "Thanh toán trực tuyến qua cổng PayPal",
  },
];

const METHOD_NOTE = {
  Cod: 'Sau khi xác nhận, gói ở trạng thái "Chờ thanh toán". Hãy đến quầy lễ tân để thanh toán, nhân viên sẽ kích hoạt gói cho bạn.',
  PayPal:
    "Bạn sẽ được chuyển sang PayPal để hoàn tất thanh toán, sau đó quay lại IronGyms và gói được kích hoạt.",
};

function StepHeading({ index, children }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 font-display text-sm font-bold tracking-widest uppercase">
      <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-content">
        {index}
      </span>
      {children}
    </h2>
  );
}

export default function MembershipCheckoutPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: rawPlans, isLoading: loadingPlans } = useAvailablePlans();
  const { data: memberships = [] } = useMyMemberships();
  const purchase = usePurchaseMembership();
  const [method, setMethod] = useState("Cod");

  const plan = useMemo(
    () => enrichPlans(rawPlans ?? []).find((p) => p.id === planId),
    [rawPlans, planId],
  );
  const current = useMemo(
    () => pickCurrentMembership(memberships),
    [memberships],
  );

  if (loadingPlans) {
    return (
      <div className="wrapper py-16 md:py-24">
        <div className="h-96 animate-pulse rounded-box bg-base-200" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="wrapper flex flex-col items-center py-24 text-center">
        <h1 className="mb-2 font-display text-2xl font-black tracking-tight uppercase">
          Không tìm thấy gói tập
        </h1>
        <p className="mb-8 text-sm text-base-content/50">
          Gói này không tồn tại hoặc đã ngừng bán.
        </p>
        <Button to="/pricing" fullWidth={false} className="rounded-lg px-8">
          Xem bảng giá
        </Button>
      </div>
    );
  }

  const isRenew =
    current?.planId === plan.id &&
    ["Active", "Expired"].includes(current.status);
  const hasActive = current?.status === "Active";

  const handleConfirm = () =>
    purchase.mutate(
      // Backend nhận field tên "method" (PurchaseMembershipRequestDto.Method), không phải "paymentMethod".
      { membershipPlanId: plan.id, method },
      {
        onSuccess: (result) => {
          const summary = {
            planName: plan.name,
            price: plan.price,
            durationLabel: plan.durationLabel,
            method,
          };

          if (method === "PayPal") {
            const approvalUrl = result?.data?.paypalApprovalUrl;
            const paymentId = result?.data?.payment?.id;
            if (!approvalUrl || !paymentId) {
              notify.error(
                "Không tạo được phiên thanh toán PayPal, vui lòng thử lại",
              );
              return;
            }
            // PayPal chỉ redirect về kèm ?token=..., nên lưu paymentId + thông tin gói
            // để trang /payment/success xác nhận thanh toán và hiển thị kết quả.
            savePendingPayPal({ paymentId, ...summary });
            window.location.href = approvalUrl;
            return;
          }

          navigate("/checkout/membership-success", {
            replace: true, // Back không quay về trang thanh toán đã hoàn tất
            state: summary,
          });
        },
      },
    );

  return (
    <div className="wrapper py-16 md:py-24">
      <Link
        to="/pricing"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-base-content/50 hover:text-primary"
      >
        <ArrowLeft size={14} />
        Quay lại bảng giá
      </Link>

      <h1 className="mb-10 font-display text-4xl font-black tracking-tight uppercase md:text-5xl">
        {isRenew ? "Gia hạn gói tập" : "Đăng ký gói tập"}
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <StepHeading index={1}>Gói tập đã chọn</StepHeading>
            <div className="rounded-box border border-primary/30 bg-base-200 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-widest text-primary uppercase">
                    {plan.durationLabel}
                  </p>
                  <p className="font-display text-2xl font-black tracking-tight uppercase">
                    {plan.name}
                  </p>
                </div>
                <Link
                  to="/pricing"
                  className="text-xs text-base-content/50 underline-offset-2 hover:text-primary hover:underline"
                >
                  Đổi gói
                </Link>
              </div>

              {plan.features.length > 0 && (
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-sm text-base-content/80"
                    >
                      <Check
                        size={16}
                        className="mt-0.5 shrink-0 text-primary"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {hasActive && (
              <p className="mt-4 flex items-start gap-2 rounded-field border border-info/30 bg-info/10 px-4 py-3 text-sm text-info">
                <Info size={16} className="mt-0.5 shrink-0" />
                Bạn đang có gói "{current.planName}" còn{" "}
                {daysLeft(current.endDate)} ngày. Hãy chắc chắn bạn muốn đăng ký
                thêm.
              </p>
            )}
          </section>

          <section>
            <StepHeading index={2}>Thông tin hội viên</StepHeading>
            <div className="flex items-center gap-4 rounded-box border border-base-content/10 bg-base-200 p-5">
              <Avatar
                src={user?.avatarUrl}
                name={user?.fullName}
                className="size-12 text-lg"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user?.fullName}</p>
                <p className="truncate text-sm text-base-content/50">
                  {user?.email}
                </p>
              </div>
              <Link
                to="/dashboard/profile"
                className="ml-auto shrink-0 text-xs text-base-content/50 hover:text-primary"
              >
                Chỉnh sửa
              </Link>
            </div>
          </section>

          <section>
            <StepHeading index={3}>Phương thức thanh toán</StepHeading>
            <div className="space-y-3">
              {METHODS.map((m) => (
                <OptionCard
                  key={m.id}
                  {...m}
                  active={method === m.id}
                  onClick={() => setMethod(m.id)}
                />
              ))}
            </div>
            <p className="mt-4 rounded-field bg-base-300 px-4 py-3 text-sm text-base-content/70">
              {METHOD_NOTE[method]}
            </p>
          </section>
        </div>

        <aside className="h-fit rounded-box border border-base-content/10 bg-base-200 p-6 lg:sticky lg:top-24">
          <h2 className="mb-5 font-display text-sm font-bold tracking-widest text-primary uppercase">
            Tóm tắt đơn đăng ký
          </h2>

          <dl className="space-y-3 border-b border-base-content/10 pb-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-base-content/50">Gói</dt>
              <dd className="text-right font-medium">{plan.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-base-content/50">Thời hạn</dt>
              <dd className="font-medium">{plan.durationLabel}</dd>
            </div>
            {plan.ptSessionCount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-base-content/50">Buổi PT kèm theo</dt>
                <dd className="font-medium">{plan.ptSessionCount} buổi</dd>
              </div>
            )}
            {plan.perMonth && (
              <div className="flex justify-between gap-4">
                <dt className="text-base-content/50">Quy đổi</dt>
                <dd className="font-medium">
                  ≈ {formatCurrency(Math.round(plan.perMonth))} / tháng
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-base-content/50">Thanh toán</dt>
              <dd className="font-medium">
                {METHODS.find((m) => m.id === method)?.title}
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-between py-5">
            <span className="font-display text-sm font-bold uppercase">
              Tổng cộng
            </span>
            <span className="font-display text-3xl font-black text-primary">
              {formatCurrency(plan.price)}
            </span>
          </div>

          <Button
            fullWidth
            loading={purchase.isPending}
            onClick={handleConfirm}
            className="rounded-lg"
          >
            {method === "PayPal"
              ? "Tiếp tục tới PayPal"
              : isRenew
                ? "Xác nhận gia hạn"
                : "Xác nhận đăng ký"}
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-base-content/40">
            <Lock size={12} />
            Thông tin thanh toán được bảo mật
          </p>
        </aside>
      </div>
    </div>
  );
}
