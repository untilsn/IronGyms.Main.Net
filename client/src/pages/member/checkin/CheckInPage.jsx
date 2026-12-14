import { CircleCheck, ScanLine, X } from "lucide-react";
import { useMemo } from "react";

import DashboardCard from "@/components/account/DashboardCard";
import { useCheckInArrival, useCheckInQr } from "@/hooks/useCheckIn";
import { useMemberSummary } from "@/hooks/useDashboard";
import { useMyMemberships } from "@/hooks/useMemberships";
import RecentCheckinsCard from "@/pages/account/dashboard/components/RecentCheckinsCard";
import { formatTime } from "@/utils/formatTime";
import { pickCurrentMembership } from "@/utils/membershipDates";

import MembershipNotice from "./components/MembershipNotice";
import QrCard from "./components/QrCard";

const STEPS = [
  "Mở trang này khi đến quầy lễ tân.",
  "Đưa mã QR vào máy quét của nhân viên.",
  "Chờ xác nhận trên màn hình quầy rồi vào tập.",
];

export default function CheckInPage() {
  const qr = useCheckInQr();
  const { arrival, dismiss } = useCheckInArrival();

  const { data: memberships = [], isLoading: loadingPlan } = useMyMemberships();
  const { data: summary, isLoading: loadingSummary } = useMemberSummary();

  const current = useMemo(
    () => pickCurrentMembership(memberships),
    [memberships],
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Tập luyện
        </p>
        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Check-in
        </h1>
        <p className="mt-2 text-sm text-base-content/60">
          Đưa mã QR này cho nhân viên quét để vào phòng tập.
        </p>
      </div>

      {arrival && (
        <div
          role="status"
          className="flex items-center gap-4 rounded-box border border-success/40 bg-success/10 p-5"
        >
          <CircleCheck
            size={40}
            strokeWidth={1.75}
            className="shrink-0 text-success"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-bold tracking-wide text-success uppercase">
              Đã check-in lúc {formatTime(arrival.checkedInAt)}
            </p>
            <p className="mt-0.5 text-sm text-base-content/65">
              Chúc bạn một buổi tập hiệu quả.
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={dismiss}
            className="cursor-pointer rounded-full p-1.5 text-base-content/50 outline-none transition-colors hover:bg-base-content/10 focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <QrCard
          token={qr.token}
          remaining={qr.remaining}
          lifetime={qr.lifetime}
          error={qr.error}
          pending={qr.pending}
          onRefresh={qr.refresh}
        />

        <div className="space-y-6">
          {loadingPlan ? (
            <div className="h-24 animate-pulse rounded-box bg-base-200" />
          ) : (
            <MembershipNotice membership={current} />
          )}

          <DashboardCard title="Cách vào phòng tập" icon={ScanLine}>
            <ol className="space-y-3">
              {STEPS.map((text, i) => (
                <li key={text} className="flex items-start gap-3 text-sm">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-base-content/75">{text}</span>
                </li>
              ))}
            </ol>
          </DashboardCard>

          {loadingSummary ? (
            <div className="h-40 animate-pulse rounded-box bg-base-200" />
          ) : (
            <RecentCheckinsCard
              checkIns={summary?.recentCheckIns ?? []}
              viewAllTo="/dashboard/checkin/history"
            />
          )}
        </div>
      </div>
    </div>
  );
}
