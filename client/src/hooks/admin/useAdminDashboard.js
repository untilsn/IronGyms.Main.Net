import { useQuery } from "@tanstack/react-query";

import { adminDashboardApi } from "@/api/admin/dashboardApi";

export const ADMIN_DASHBOARD_KEY = ["admin", "dashboard"];

// Tổng quan là màn hình để mở sẵn ở quầy nên tự làm mới mỗi phút (và khi quay lại tab).
// Các thao tác ở trang khác (xác nhận COD, duyệt đơn...) có thể invalidate ADMIN_DASHBOARD_KEY nếu muốn cập nhật tức thì.
export function useAdminDashboard() {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEY,
    queryFn: adminDashboardApi.get,
    refetchInterval: 60_000,
  });
}
