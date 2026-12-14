import {
  useConfirmCodPayment,
  useUpdateOrderStatus,
} from "@/hooks/admin/useAdminOrders";
import { useConfirm } from "@/hooks/useConfirm";
import { formatCurrency } from "@/utils/formatCurrency";
import { getNextAction } from "@/utils/orderStatus";

// Thao tác trên đơn (xác nhận, sẵn sàng, hoàn tất, huỷ, thu COD) kèm hộp xác nhận.
// Dùng chung cho danh sách và trang chi tiết để hai nơi cư xử giống hệt nhau.
export function useOrderActions() {
  const confirm = useConfirm();
  const updateStatus = useUpdateOrderStatus();
  const confirmCod = useConfirmCodPayment();

  const askCod = async (order) => {
    const ok = await confirm({
      title: `Đã thu ${formatCurrency(order.totalAmount)}?`,
      description: `Ghi nhận thanh toán COD của đơn ${order.orderCode} thành công và hoàn tất đơn. Chỉ bấm khi đã nhận đủ tiền mặt, không thể hoàn tác.`,
      confirmText: "Đã thu tiền",
      variant: "primary",
    });
    if (ok) confirmCod.mutate(order.id);
  };

  const askStatus = async (order, status, copy) => {
    const ok = await confirm({ variant: "primary", ...copy });
    if (ok) updateStatus.mutate({ id: order.id, status });
  };

  const advance = (order) => {
    const next = getNextAction(order);
    if (!next) return;
    if (next.kind === "cod") return askCod(order);
    const copy = {
      Confirmed: {
        title: "Xác nhận đơn hàng?",
        description: `Đơn ${order.orderCode} sẽ chuyển sang "Đã xác nhận" để bắt đầu chuẩn bị hàng.`,
        confirmText: "Xác nhận đơn",
      },
      Ready: {
        title: "Đơn đã sẵn sàng?",
        description: `Đơn ${order.orderCode} chuyển sang "Sẵn sàng": hàng đã chuẩn bị xong để khách nhận.`,
        confirmText: "Đã sẵn sàng",
      },
      Completed: {
        title: "Hoàn tất đơn hàng?",
        description: `Đơn ${order.orderCode} đã giao xong và không thể thay đổi nữa.`,
        confirmText: "Hoàn tất đơn",
      },
    }[next.status];
    return askStatus(order, next.status, copy);
  };

  const cancel = async (order) => {
    const ok = await confirm({
      title: "Huỷ đơn hàng?",
      description: `Đơn ${order.orderCode} sẽ bị huỷ và sản phẩm được hoàn lại kho. Không thể hoàn tác.`,
      confirmText: "Huỷ đơn hàng",
      cancelText: "Giữ đơn hàng",
      variant: "danger",
    });
    if (ok) updateStatus.mutate({ id: order.id, status: "Cancelled" });
  };

  return {
    advance,
    cancel,
    confirmCod: askCod,
    pending: updateStatus.isPending || confirmCod.isPending,
  };
}
