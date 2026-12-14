import { CreditCard } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDate } from "@/utils/formatDateTime";
import { MEMBERSHIP_STATUS as RECORD_STATUS } from "@/utils/membershipStatus";

// Admin chỉ XEM lịch sử gói tập, không sửa tại đây (dữ liệu giao dịch).
export default function MemberMembershipsCard({ memberships }) {
  return (
    <AdminCard title="Lịch sử gói tập" icon={CreditCard}>
      {memberships.length === 0 ? (
        <p className="text-sm text-base-content/50">Chưa đăng ký gói nào.</p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {memberships.map((x) => (
            <li
              key={x.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium">{x.planName}</p>
                <p className="text-xs text-base-content/50">
                  {formatDate(x.startDate)} – {formatDate(x.endDate)}
                  {x.ptSessionsTotal > 0 && ` · ${x.ptSessionsTotal} buổi PT`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">
                  {formatCurrency(x.price)}
                </span>
                <Pill
                  cfg={
                    RECORD_STATUS[x.status] ?? {
                      label: x.status,
                      className: "bg-base-300 text-base-content/70",
                    }
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
