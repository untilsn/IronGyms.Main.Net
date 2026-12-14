import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminSchedulesApi } from "@/api/admin/schedulesApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "schedules"];

export function useAdminSchedules(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminSchedulesApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminScheduleSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: adminSchedulesApi.summary,
  });
}

// Danh sách PT cho ô lọc - gần như không đổi nên không cần nạp lại liên tục.
export function useScheduleFilterOptions() {
  return useQuery({
    queryKey: [...KEY, "filter-options"],
    queryFn: adminSchedulesApi.filterOptions,
    staleTime: 5 * 60 * 1000,
  });
}

// Mọi thay đổi trạng thái buổi đều ảnh hưởng: danh sách + thống kê của trang này, lịch của hội viên / PT,
// slot trống, số buổi PT đã dùng ở đăng ký gói và tổng quan.
function invalidateScheduleData(queryClient) {
  queryClient.invalidateQueries({ queryKey: KEY });
  queryClient.invalidateQueries({ queryKey: ["schedules"] });
  queryClient.invalidateQueries({ queryKey: ["trainers", "slots"] });
  queryClient.invalidateQueries({ queryKey: ["admin", "memberships"] });
  queryClient.invalidateQueries({ queryKey: ["admin", "trainers"] });
  queryClient.invalidateQueries({ queryKey: ["memberships"] });
  queryClient.invalidateQueries({ queryKey: ["dashboard"] });
}

function useScheduleMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      invalidateScheduleData(queryClient);
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

// variables: { id, reason?, refund? }
export const useAdminCancelSchedule = () =>
  useScheduleMutation(
    ({ id, ...payload }) => adminSchedulesApi.cancel(id, payload),
    "Huỷ buổi tập thất bại",
  );

export const useAdminCompleteSchedule = () =>
  useScheduleMutation(adminSchedulesApi.complete, "Không đánh dấu hoàn thành được");

export const useAdminNoShowSchedule = () =>
  useScheduleMutation(adminSchedulesApi.noShow, "Không đánh dấu vắng mặt được");
