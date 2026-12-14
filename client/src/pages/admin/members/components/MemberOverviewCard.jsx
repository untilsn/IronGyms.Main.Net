import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getAccountStatus, getMembershipStatus } from "@/utils/memberStatus";

export default function MemberOverviewCard({ member }) {
  return (
    <AdminCard title="Tổng quan">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar
          src={member.avatarUrl}
          name={member.fullName}
          className="size-20 text-3xl"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-2xl font-bold tracking-wide">
            {member.fullName}
          </p>
          <p className="truncate text-sm text-base-content/60">{member.email}</p>
          <p className="mt-1.5 text-sm text-base-content/60">
            <span className="font-semibold text-base-content">Tham gia:</span>{" "}
            {formatDate(member.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          <Pill cfg={getAccountStatus(member.isActive)} />
          <Pill cfg={getMembershipStatus(member.membershipStatus)} />
          {member.currentPlanName && (
            <Pill
              cfg={{
                label: `Gói ${member.currentPlanName}`,
                className: "bg-primary/15 text-primary",
              }}
            />
          )}
        </div>
      </div>

      {member.currentPlanName && member.currentPlanEndDate && (
        <p className="mt-5 rounded-field bg-base-300/60 px-4 py-3 text-sm text-base-content/70">
          Gói <strong className="text-base-content">{member.currentPlanName}</strong>{" "}
          hết hạn vào ngày{" "}
          <strong className="text-base-content">
            {formatDate(member.currentPlanEndDate)}
          </strong>
          .
        </p>
      )}
    </AdminCard>
  );
}
