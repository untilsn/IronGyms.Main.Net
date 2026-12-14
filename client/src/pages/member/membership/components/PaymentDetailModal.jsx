import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency } from "@/utils/formatCurrency";
import { formatDateTime } from "@/utils/formatDateTime";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS } from "@/utils/membershipStatus";

function Row({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-base-content/10 py-3 last:border-b-0">
      <dt className="text-sm text-base-content/50">{label}</dt>
      <dd className="text-right text-sm font-medium break-all">{children}</dd>
    </div>
  );
}

export default function PaymentDetailModal({ payment, onClose }) {
  return (
    <Modal open={Boolean(payment)} onClose={onClose} title="Chi tiết giao dịch">
      {payment && (
        <dl>
          <Row label="Số tiền">
            <span className="font-display text-lg font-black text-primary">
              {formatCurrency(payment.amount)}
            </span>
          </Row>
          <Row label="Trạng thái">
            <StatusBadge
              config={PAYMENT_STATUS[payment.status]}
              fallback={payment.status}
            />
          </Row>
          <Row label="Phương thức">
            {PAYMENT_METHOD_LABEL[payment.method] ?? payment.method}
          </Row>
          <Row label="Ngày tạo">{formatDateTime(payment.createdAt)}</Row>
          <Row label="Ngày thanh toán">
            {payment.paidAt
              ? formatDateTime(payment.paidAt)
              : "Chưa thanh toán"}
          </Row>
          {payment.providerTransactionId && (
            <Row label="Mã PayPal">{payment.providerTransactionId}</Row>
          )}
        </dl>
      )}
    </Modal>
  );
}
