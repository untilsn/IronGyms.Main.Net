import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { paymentsApi } from "@/api/paymentsApi";

// Thanh toán/huỷ đơn đều làm đổi giỏ hàng, đơn, thanh toán, tồn kho và số liệu dashboard.
const REFRESH_KEYS = ["cart", "orders", "payments", "products", "dashboard"];

// Message hiển thị cho lỗi của luồng PayPal: lỗi từ backend (axios) hoặc lỗi của chính PayPal SDK.
export const paypalErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function usePayPalOrderPayment() {
  const queryClient = useQueryClient();

  const refresh = useCallback(() => {
    for (const key of REFRESH_KEYS)
      queryClient.invalidateQueries({ queryKey: [key] });
  }, [queryClient]);

  // Backend capture theo mã PayPal đã lưu cho paymentId này, rồi chuyển đơn sang "Đã xác nhận".
  const capture = useCallback(
    async (paymentId) => {
      const result = await paymentsApi.capturePayPal(paymentId);
      refresh();
      return result;
    },
    [refresh],
  );

  return { refresh, capture };
}
