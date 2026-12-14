import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminMembershipsApi } from "@/api/admin/membershipsApi";
import { adminPaymentsApi } from "@/api/admin/paymentsApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "memberships"];

export function useAdminMemberships(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminMembershipsApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminMembershipSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: adminMembershipsApi.summary,
  });
}

// Danh sách gói cho ô lọc - gần như không đổi nên không cần nạp lại liên tục.
export function useMembershipPlanOptions() {
  return useQuery({
    queryKey: [...KEY, "plan-options"],
    queryFn: adminMembershipsApi.planOptions,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAdminMembership(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminMembershipsApi.getById(id),
    enabled: Boolean(id),
  });
}

// Thu COD của gói: gói chuyển Active, ảnh hưởng gói của hội viên, doanh thu theo gói, hội viên và dashboard.
export function useConfirmMembershipCod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminPaymentsApi.confirmCod,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["admin", "membership-plans"] }); // gồm báo cáo doanh thu
      queryClient.invalidateQueries({ queryKey: ["admin", "members"] });
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, "Xác nhận thanh toán thất bại"),
  });
}
