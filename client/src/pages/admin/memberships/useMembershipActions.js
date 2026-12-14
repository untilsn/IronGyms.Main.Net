import { useConfirmMembershipCod } from "@/hooks/admin/useAdminMemberships";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCurrency } from "@/utils/formatCurrency";

// Thao tác thu tiền COD kèm hộp xác nhận. Dùng chung cho danh sách và trang chi tiết.
export function useMembershipActions() {
  const confirm = useConfirm();
  const confirmCod = useConfirmMembershipCod();

  // Gói chờ thanh toán bằng COD và giao dịch còn Pending thì staff thu tiền được.
  const canConfirmCod = (m) =>
    m.paymentMethod === "Cod" &&
    m.paymentStatus === "Pending" &&
    Boolean(m.paymentId);

  const askCod = async (m) => {
    const ok = await confirm({
      title: `Đã thu ${formatCurrency(m.price)}?`,
      description: `Ghi nhận thanh toán tiền mặt gói "${m.planName}" của ${m.memberName}. Gói sẽ được kích hoạt ngay và xếp ngày nối tiếp gói đang dùng (nếu có). Chỉ bấm khi đã nhận đủ tiền, không thể hoàn tác.`,
      confirmText: "Đã thu tiền",
      variant: "primary",
    });
    if (ok) confirmCod.mutate(m.paymentId);
  };

  return { canConfirmCod, askCod, confirming: confirmCod.isPending };
}
