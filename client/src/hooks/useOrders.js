import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ordersApi } from "@/api/ordersApi";
import { notify } from "@/utils/toast";

export function useCheckout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ordersApi.checkout,
    onSuccess: (result) => {
      // Backend đã xoá CartItem lúc checkout - nạp lại để giỏ hàng trống ở mọi nơi.
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] }); // thêm dòng này
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      notify.success(result.message);
      // replace: nút Back không quay về trang checkout với giỏ hàng đã trống.
      navigate(`/orders/${result.data.id}/success`, { replace: true });
    },
    onError: (error) =>
      notify.apiError(error, "Đặt hàng thất bại, vui lòng thử lại"),
  });
}

export function useMyOrder(id) {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => ordersApi.getMyOrderById(id),
    enabled: Boolean(id),
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: (result) => {
      // Huỷ đơn hoàn lại tồn kho nên làm mới cả danh sách sản phẩm.
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      notify.success(result.message);
    },
    onError: (error) =>
      notify.apiError(error, "Huỷ đơn thất bại, vui lòng thử lại"),
  });
}
