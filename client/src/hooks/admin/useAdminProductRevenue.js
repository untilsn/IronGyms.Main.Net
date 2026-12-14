import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { adminProductRevenueApi } from "@/api/admin/productRevenueApi";

// Cố ý nằm dưới key ["admin", "products"]: đổi tên/giá/trạng thái sản phẩm (useAdminProducts) sẽ tự làm báo cáo
// này nạp lại. Xác nhận thanh toán COD hoặc đổi trạng thái đơn cũng làm đổi số liệu -> nên invalidate key này.
const KEY = ["admin", "products", "revenue"];

export function useAdminProductRevenue(params) {
  return useQuery({
    queryKey: [...KEY, "overview", params],
    queryFn: () => adminProductRevenueApi.overview(params),
    placeholderData: keepPreviousData, // đổi khoảng ngày không nháy skeleton
  });
}

export function useAdminProductRevenueDetail(id, params) {
  return useQuery({
    queryKey: [...KEY, "detail", id, params],
    queryFn: () => adminProductRevenueApi.detail(id, params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminProductSales(id, params) {
  return useQuery({
    queryKey: [...KEY, "sales", id, params],
    queryFn: () => adminProductRevenueApi.sales(id, params),
    placeholderData: keepPreviousData,
  });
}
