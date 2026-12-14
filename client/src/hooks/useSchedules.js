import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { schedulesApi } from "@/api/schedulesApi";
import { notify } from "@/utils/toast";

const toList = (data) => (Array.isArray(data) ? data : (data?.items ?? []));

const selectList = (data) => toList(data);

// Mọi thay đổi lịch đều ảnh hưởng: danh sách lịch, quota, slot trống, số buổi PT ở gói tập và tổng quan.
function invalidateScheduleData(queryClient) {
  queryClient.invalidateQueries({ queryKey: ["schedules"] });
  queryClient.invalidateQueries({ queryKey: ["trainers", "slots"] });
  queryClient.invalidateQueries({ queryKey: ["memberships"] });
  queryClient.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useMySchedules(params) {
  return useQuery({
    queryKey: ["schedules", "mine", params ?? {}],
    queryFn: () => schedulesApi.getMine(params),
    select: selectList,
    staleTime: 15_000,
  });
}

export function useMyPtQuota() {
  return useQuery({
    queryKey: ["schedules", "quota"],
    queryFn: schedulesApi.getMyQuota,
    select: selectList,
  });
}

export function useBookSchedules() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      try {
        return await schedulesApi.book(payload);
      } catch (error) {
        // Không buổi nào đặt được: backend trả 400 nhưng body vẫn có danh sách lý do từng buổi.
        // Coi như kết quả bình thường để UI liệt kê "buổi nào lỗi vì sao" thay vì chỉ một toast chung.
        const body = error?.response?.data;
        if (body?.data?.failed) return body;
        throw error;
      }
    },
    onSuccess: () => invalidateScheduleData(queryClient),
    onError: (error) =>
      notify.apiError(error, "Đặt lịch thất bại, vui lòng thử lại"),
  });
}

export function useCancelSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }) => schedulesApi.cancel(id, { reason }),
    onSuccess: (result) => {
      invalidateScheduleData(queryClient);
      notify.success(result.message);
    },
    onError: (error) =>
      notify.apiError(error, "Huỷ lịch thất bại, vui lòng thử lại"),
  });
}

// ---------------------------- Dành cho Trainer ----------------------------

export function useTrainerSchedules(params) {
  return useQuery({
    queryKey: ["schedules", "trainer", params],
    queryFn: () => schedulesApi.getTrainerSchedules(params),
    select: selectList,
    placeholderData: keepPreviousData, // đổi tuần thì giữ danh sách cũ mờ đi thay vì nhấp nháy
  });
}

function useScheduleResultMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      invalidateScheduleData(queryClient);
      notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useCompleteSchedule = () =>
  useScheduleResultMutation(schedulesApi.complete, "Không đánh dấu hoàn thành được");

export const useNoShowSchedule = () =>
  useScheduleResultMutation(schedulesApi.noShow, "Không đánh dấu vắng mặt được");
