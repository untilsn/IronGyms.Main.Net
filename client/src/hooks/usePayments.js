import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { paymentsApi } from "@/api/paymentsApi";
import { notify } from "@/utils/toast";

export function useMyOrderPayments({ status, page = 1, pageSize = 10 }) {
  return useQuery({
    // Prefix ["payments", ...] để invalidate chung được với hook của gói tập.
    queryKey: ["payments", "orders", { status, page, pageSize }],
    queryFn: () =>
      paymentsApi.getMyOrderPayments({
        status: status || undefined, // "" -> không gửi param
        page,
        pageSize,
      }),
    placeholderData: keepPreviousData,
  });
}

// Cấu hình PayPal gần như không đổi trong phiên làm việc nên cache luôn, không refetch.
export function usePayPalConfig() {
  return useQuery({
    queryKey: ["paypal-config"],
    queryFn: paymentsApi.getPayPalConfig,
    staleTime: Infinity,
  });
}

// Xác nhận thanh toán PayPal sau khi khách duyệt bên PayPal -> gói tập được kích hoạt.
export function useCapturePayPalPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: paymentsApi.capturePayPal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) =>
      notify.apiError(error, "Xác nhận thanh toán PayPal thất bại"),
  });
}
