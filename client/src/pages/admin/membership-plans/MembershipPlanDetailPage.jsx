import {
  ArrowLeft,
  CalendarClock,
  CircleCheck,
  Dumbbell,
  Pencil,
  Ticket,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import {
  useAdminPlan,
  useSetPlanStatus,
  useUpdatePlan,
} from "@/hooks/admin/useAdminMembershipPlans";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate, formatDateTime } from "@/utils/formatDateTime";
import { durationLabel } from "@/utils/planPricing";
import { getPlanStatus } from "@/utils/planStatus";

import PlanBadges from "./components/PlanBadges";
import PlanForm from "./components/PlanForm";

const FORM_ID = "plan-edit-form";

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-box bg-base-200 px-5 py-4">
      <p className="text-xs text-base-content/55">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">
        {value}
        {hint && (
          <span className="ml-2 text-sm font-medium text-base-content/45">{hint}</span>
        )}
      </p>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 rounded-box border border-base-content/10 p-6">
      <div className="h-16 w-1/2 animate-pulse rounded-box bg-base-200" />
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-box bg-base-200" />
        ))}
      </div>
      <div className="h-40 animate-pulse rounded-box bg-base-200" />
    </div>
  );
}

function PlanDetailContent({ id }) {
  const location = useLocation();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/membership-plans";

  const { data: plan, isLoading, isError, refetch } = useAdminPlan(id);
  const update = useUpdatePlan();
  const setStatus = useSetPlanStatus();
  const confirm = useConfirm();
  // Bấm biểu tượng bút ở danh sách thì mở thẳng chế độ sửa.
  const [editing, setEditing] = useState(Boolean(location.state?.edit));

  const handleSubmit = (payload) =>
    update.mutate(
      // Form không có ô trạng thái bán (đã có nút Ngừng bán / Mở bán lại), giữ nguyên giá trị hiện tại.
      { id, payload: { ...payload, isActive: plan.isActive } },
      { onSuccess: () => setEditing(false) },
    );

  const handleToggleStatus = async () => {
    const next = !plan.isActive;
    const ok = await confirm({
      title: next ? "Mở bán lại gói tập?" : "Ngừng bán gói tập?",
      description: next
        ? `Gói "${plan.name}" sẽ hiển thị lại ở trang Bảng giá và hội viên có thể đăng ký.`
        : `Gói "${plan.name}" sẽ ẩn khỏi trang Bảng giá. Hội viên đang dùng gói vẫn giữ quyền lợi đến hết hạn.`,
      confirmText: next ? "Mở bán lại" : "Ngừng bán",
      variant: next ? "primary" : "warning",
    });
    if (ok) setStatus.mutate({ id, isActive: next });
  };

  const breadcrumb = (status) => (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-base-content/60 transition-colors hover:text-primary"
        >
          <ArrowLeft size={16} /> Quản lý gói tập
        </Link>
        <span className="text-base-content/30">/</span>
        <span className="text-base-content/80">Chi tiết gói</span>
      </nav>
      {status}
    </div>
  );

  if (isLoading) {
    return (
      <>
        {breadcrumb(null)}
        <Skeleton />
      </>
    );
  }

  if (isError || !plan) {
    return (
      <>
        {breadcrumb(null)}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy gói tập hoặc không tải được thông tin.
          </p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      </>
    );
  }

  const Icon = plan.ptSessionCount > 0 ? Dumbbell : Ticket;
  const days = plan.durationDays;
  const label = durationLabel(days);

  return (
    <>
      {breadcrumb(<Pill cfg={getPlanStatus(plan.isActive)} />)}

      <section className="rounded-box border border-base-content/10 bg-base-100 p-6">
        {/* Đầu thẻ: biểu tượng, tên, nhãn và nút thao tác */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-box bg-base-300">
              <Icon size={26} />
            </span>
            <div className="min-w-0">
              <h1 className="heading-vn truncate font-display text-xl font-bold md:text-2xl">
                {plan.name}
              </h1>
              <p className="text-sm text-base-content/60">
                Gói tập · Cập nhật lần cuối {formatDate(plan.updatedAt ?? plan.createdAt)}
              </p>
              <div className="mt-1.5 empty:hidden">
                <PlanBadges plan={plan} />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {editing ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth={false}
                  disabled={update.isPending}
                  onClick={() => setEditing(false)}
                  className="rounded-full"
                >
                  Huỷ
                </Button>
                <Button
                  type="submit"
                  form={FORM_ID}
                  size="sm"
                  fullWidth={false}
                  loading={update.isPending}
                  className="rounded-full"
                >
                  Lưu thay đổi
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  fullWidth={false}
                  disabled={setStatus.isPending}
                  onClick={handleToggleStatus}
                  className="rounded-full"
                >
                  {plan.isActive ? "Ngừng bán" : "Mở bán lại"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth={false}
                  leftIcon={<Pencil size={14} />}
                  onClick={() => setEditing(true)}
                  className="rounded-full"
                >
                  Chỉnh sửa
                </Button>
              </>
            )}
          </div>
        </header>

        <hr className="my-6 border-base-content/10" />

        {editing ? (
          <PlanForm
            key={plan.updatedAt ?? "new"}
            formId={FORM_ID}
            plan={plan}
            onSubmit={handleSubmit}
          />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Giá gói" value={formatCurrency(plan.price)} />
              <Stat
                label="Thời hạn"
                value={`${days} ngày`}
                hint={label !== `${days} ngày` ? `≈ ${label}` : undefined}
              />
              <Stat
                label="Buổi PT kèm"
                value={plan.ptSessionCount > 0 ? `${plan.ptSessionCount} buổi` : "Không kèm PT"}
              />
              <Stat label="Hội viên đang dùng" value={plan.activeMemberCount} />
            </div>

            <h2 className="mt-8 font-display text-base font-bold">Thông tin gói tập</h2>

            <dl className="mt-4 space-y-5">
              <div>
                <dt className="text-sm text-base-content/55">Mô tả</dt>
                <dd className="mt-2 leading-relaxed">
                  {plan.description || (
                    <span className="text-base-content/40">Chưa có mô tả.</span>
                  )}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-base-content/55">Quyền lợi</dt>
                <dd className="mt-3">
                  {plan.features.length === 0 ? (
                    <span className="text-base-content/40">Chưa có quyền lợi nào.</span>
                  ) : (
                    <ul className="space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-3">
                          <CircleCheck size={16} className="shrink-0 text-success" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            </dl>
          </>
        )}

        <hr className="my-6 border-base-content/10" />

        {/* Thông tin hệ thống */}
        <ul className="divide-y divide-base-content/10">
          <li className="flex items-center justify-between gap-4 pb-4">
            <div className="flex items-center gap-3">
              <CalendarClock size={18} className="text-base-content/50" />
              <div>
                <p className="text-sm font-medium">Ngày tạo</p>
                <p className="text-xs text-base-content/50">Thông tin hệ thống</p>
              </div>
            </div>
            <span className="text-sm">{formatDateTime(plan.createdAt) || "—"}</span>
          </li>
          {plan.updatedAt && (
            <li className="flex items-center justify-between gap-4 pt-4">
              <div className="flex items-center gap-3">
                <CalendarClock size={18} className="text-base-content/50" />
                <div>
                  <p className="text-sm font-medium">Cập nhật lần cuối</p>
                  <p className="text-xs text-base-content/50">Thông tin hệ thống</p>
                </div>
              </div>
              <span className="text-sm">{formatDateTime(plan.updatedAt)}</span>
            </li>
          )}
        </ul>
      </section>
    </>
  );
}

// key={id}: đổi sang gói khác thì dựng lại toàn bộ (chế độ sửa không "dính" sang gói khác).
export default function MembershipPlanDetailPage() {
  const { id } = useParams();
  return <PlanDetailContent key={id} id={id} />;
}
