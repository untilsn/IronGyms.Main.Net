import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { adminPlanRevenueApi } from "@/api/admin/planRevenueApi";

// Cố ý nằm dưới key ["admin", "membership-plans"]: đổi tên/giá/trạng thái gói (useAdminMembershipPlans)
// sẽ tự làm báo cáo này nạp lại. Sau này xác nhận thanh toán COD cũng nên invalidate key này.
const KEY = ["admin", "membership-plans", "revenue"];

export function useAdminPlanRevenue(params) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => adminPlanRevenueApi.list(params),
    placeholderData: keepPreviousData, // đổi khoảng ngày không nháy skeleton
  });
}
