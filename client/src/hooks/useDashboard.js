import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/api/dashboardApi";

// enabled=false cho Trainer: endpoint này chỉ dành cho Member.
export function useMemberSummary({ enabled = true } = {}) {
  return useQuery({
    queryKey: ["dashboard", "member-summary"],
    queryFn: dashboardApi.getMemberSummary,
    enabled,
    staleTime: 60_000,
  });
}
