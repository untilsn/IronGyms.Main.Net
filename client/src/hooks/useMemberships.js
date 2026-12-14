import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { membershipsApi } from "@/api/membershipsApi";
import { membershipPlansApi } from "@/api/membershipPlansApi";
import { paymentsApi } from "@/api/paymentsApi";
import { effectiveStatus } from "@/utils/membershipDates";
import { notify } from "@/utils/toast";

const toList = (data) => (Array.isArray(data) ? data : (data?.items ?? []));

// Chuẩn hoá về 1 dạng duy nhất cho UI. Các "??" bên dưới phủ vài kiểu đặt tên DTO có thể gặp
// vì mình chưa thấy DTO thật. Khi đã chắc tên field, rút gọn lại cho sạch.
const toMembership = (m) => ({
  id: m.id,
  startDate: m.startDate,
  endDate: m.endDate,
  planId: m.membershipPlanId ?? m.membershipPlan?.id ?? m.plan?.id,
  planName: m.planName ?? m.membershipPlan?.name ?? m.plan?.name ?? "—",
  price:
    m.price ?? m.planPrice ?? m.membershipPlan?.price ?? m.plan?.price ?? null,
  status: effectiveStatus(m),
  // Buổi PT: total là snapshot lúc mua (0 = gói thường), used/remaining do backend tính từ lịch đã đặt.
  ptSessionsTotal: m.ptSessionsTotal ?? 0,
  ptSessionsUsed: m.ptSessionsUsed ?? 0,
  ptSessionsRemaining: m.ptSessionsRemaining ?? 0,
});

// Khai báo select bên ngoài hook để tham chiếu ổn định, tránh chạy lại mỗi lần render.
const selectMemberships = (data) => toList(data).map(toMembership);
const selectPlans = (data) =>
  [...toList(data)].sort((a, b) => a.durationDays - b.durationDays);

export function useMyMemberships() {
  return useQuery({
    queryKey: ["memberships", "mine"],
    queryFn: membershipsApi.getMine,
    select: selectMemberships,
  });
}

export function useAvailablePlans() {
  return useQuery({
    queryKey: ["membership-plans", "available"],
    queryFn: membershipPlansApi.getAll,
    select: selectPlans,
    staleTime: 5 * 60_000,
  });
}

export function useMembershipPayments(membershipId) {
  return useQuery({
    queryKey: ["payments", "membership", membershipId],
    queryFn: () => paymentsApi.getByMembership(membershipId),
    enabled: Boolean(membershipId),
  });
}

export function usePurchaseMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: membershipsApi.purchase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memberships"] });
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) =>
      notify.apiError(error, "Đăng ký gói tập thất bại, vui lòng thử lại"),
  });
}
