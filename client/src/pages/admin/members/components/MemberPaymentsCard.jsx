import { Wallet } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Pill from "@/components/ui/Pill";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import {
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS,
} from "@/utils/membershipStatus";

export default function MemberPaymentsCard({ payments }) {
  return (
    <AdminCard title="Thanh toán gần đây" icon={Wallet}>
      {payments.length === 0 ? (
        <p className="text-sm text-base-content/50">Chưa có giao dịch.</p>
      ) : (
        <ul className="divide-y divide-base-content/10">
          {payments.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <p className="font-semibold">{formatCurrency(p.amount)}</p>
                <p className="text-xs text-base-content/50">
                  {p.for === "Order" ? "Đơn hàng" : "Gói tập"} ·{" "}
                  {PAYMENT_METHOD_LABEL[p.method] ?? p.method} ·{" "}
                  {formatDateTime(p.createdAt)}
                </p>
              </div>
              <Pill
                cfg={
                  PAYMENT_STATUS[p.status] ?? {
                    label: p.status,
                    className: "bg-base-300 text-base-content/70",
                  }
                }
              />
            </li>
          ))}
        </ul>
      )}
    </AdminCard>
  );
}
