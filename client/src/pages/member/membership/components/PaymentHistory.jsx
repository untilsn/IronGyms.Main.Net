import { useState } from "react";
import { RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { useMembershipPayments } from "@/hooks/useMemberships";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS } from "@/utils/membershipStatus";
import PaymentDetailModal from "./PaymentDetailModal";

const th =
  "py-3 pr-4 text-left text-xs font-bold tracking-widest text-base-content/40 uppercase";

export default function PaymentHistory({ membershipId }) {
  const {
    data: payments = [],
    isLoading,
    isError,
    refetch,
  } = useMembershipPayments(membershipId);
  const [detail, setDetail] = useState(null);

  if (!membershipId) {
    return (
      <p className="py-6 text-center text-sm text-base-content/40">
        Chưa có gói tập nào để hiển thị thanh toán.
      </p>
    );
  }
  if (isLoading)
    return <div className="h-24 animate-pulse rounded-field bg-base-300" />;

  if (isError) {
    return (
      <div className="py-6 text-center">
        <p className="mb-3 text-sm text-error">
          Không tải được lịch sử thanh toán.
        </p>
        <Button
          variant="outline"
          size="xs"
          fullWidth={false}
          leftIcon={<RefreshCw size={12} />}
          onClick={() => refetch()}
          className="rounded-md"
        >
          Thử lại
        </Button>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-base-content/40">
        Chưa có giao dịch nào cho gói này.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse">
          <thead>
            <tr className="border-b border-base-content/10">
              <th className={th}>Ngày</th>
              <th className={th}>Số tiền</th>
              <th className={th}>Phương thức</th>
              <th className={th}>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr
                key={p.id}
                className="border-b border-base-content/10 last:border-b-0"
              >
                <td className="py-3 pr-4 text-sm whitespace-nowrap">
                  {formatDateTime(p.paidAt ?? p.createdAt)}
                </td>
                <td className="py-3 pr-4 text-sm font-semibold">
                  {formatCurrency(p.amount)}
                </td>
                <td className="py-3 pr-4 text-sm text-base-content/70">
                  {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
                </td>
                <td className="py-3 pr-4">
                  <StatusBadge
                    config={PAYMENT_STATUS[p.status]}
                    fallback={p.status}
                  />
                </td>
                <td className="py-3 text-right">
                  <Button
                    variant="ghost"
                    size="xs"
                    fullWidth={false}
                    onClick={() => setDetail(p)}
                    className="rounded-md"
                  >
                    Chi tiết
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaymentDetailModal payment={detail} onClose={() => setDetail(null)} />
    </>
  );
}
