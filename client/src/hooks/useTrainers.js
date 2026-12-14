import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { trainersApi } from "@/api/trainersApi";
import { notify } from "@/utils/toast";

export function useTrainers() {
  return useQuery({
    queryKey: ["trainers"],
    queryFn: trainersApi.getAll,
    staleTime: 5 * 60_000,
  });
}

// Tách options ra để dùng được cả với useQuery lẫn queryClient.fetchQuery (nạp trước các tuần khác
// khi đặt lặp) - cùng queryKey nên hai nơi dùng chung cache.
export const trainerSlotsQuery = (trainerId, from, to) => ({
  queryKey: ["trainers", "slots", trainerId, from, to],
  queryFn: () => trainersApi.getSlots(trainerId, { from, to }),
  staleTime: 30_000,
});

export function useTrainerSlots(trainerId, from, to) {
  return useQuery({
    ...trainerSlotsQuery(trainerId, from, to),
    enabled: Boolean(trainerId),
    // Đổi tuần thì giữ lưới cũ mờ đi thay vì nhấp nháy skeleton; nhưng đổi PT thì KHÔNG được
    // hiện slot của PT trước (queryKey[2] là trainerId).
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === trainerId ? previous : undefined,
  });
}

// ---------------------------- Dành cho Trainer ----------------------------

const MY_AVAILABILITY_KEY = ["trainers", "me", "availability"];

export function useMyAvailability() {
  return useQuery({
    queryKey: MY_AVAILABILITY_KEY,
    queryFn: trainersApi.getMyAvailability,
  });
}

export function useReplaceMyAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: trainersApi.replaceMyAvailability,
    onSuccess: (result) => {
      queryClient.setQueryData(MY_AVAILABILITY_KEY, result.data);
      // Giờ rảnh đổi thì slot trống mà Member nhìn thấy cũng đổi.
      queryClient.invalidateQueries({ queryKey: ["trainers", "slots"] });
      notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, "Lưu giờ rảnh thất bại"),
  });
}
