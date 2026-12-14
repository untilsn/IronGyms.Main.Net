import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminOrdersApi } from "@/api/admin/ordersApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "orders"];

export function useAdminOrders(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminOrdersApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminOrderSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: adminOrdersApi.summary,
  });
}

export function useAdminOrder(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminOrdersApi.getById(id),
    enabled: Boolean(id),
  });
}

// Đổi trạng thái/thu tiền ảnh hưởng nhiều nơi: đơn của hội viên, lịch sử thanh toán, tồn kho
// (huỷ đơn hoàn kho) và số liệu dashboard.
function useOrderMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useUpdateOrderStatus = () =>
  useOrderMutation(
    ({ id, status }) => adminOrdersApi.updateStatus(id, status),
    "Cập nhật trạng thái đơn hàng thất bại",
  );

export const useConfirmCodPayment = () =>
  useOrderMutation(
    (id) => adminOrdersApi.confirmCod(id),
    "Xác nhận thanh toán COD thất bại",
  );
