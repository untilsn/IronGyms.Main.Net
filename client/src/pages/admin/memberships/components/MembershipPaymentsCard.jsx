import { Receipt } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS } from "@/utils/membershipStatus";

// Admin chỉ XEM giao dịch tại đây; thu tiền COD bấm ở nút trên đầu trang.
export default function MembershipPaymentsCard({ payments }) {
  return (
    <AdminCard title="Giao dịch" icon={Receipt}>
      {payments.length === 0 ? (
        <p className="text-sm text-base-content/50">Chưa có giao dịch nào.</p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {payments.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
                </p>
                <p className="text-xs text-base-content/50">
                  {p.paidAt
                    ? `Thanh toán ${formatDateTime(p.paidAt)}`
                    : `Tạo lúc ${formatDateTime(p.createdAt)}`}
                </p>
                {p.providerTransactionId && (
                  <p className="mt-0.5 font-mono text-[11px] break-all text-base-content/40">
                    {p.providerTransactionId}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold tabular-nums">
                  {formatCurrency(p.amount)}
                </span>
                <Pill
                  cfg={
                    PAYMENT_STATUS[p.status] ?? {
                      label: p.status,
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
