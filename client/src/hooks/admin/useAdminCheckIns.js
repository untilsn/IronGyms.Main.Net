import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminCheckInsApi } from "@/api/admin/checkInsApi";

const KEY = ["admin", "checkins"];

// refetchInterval: danh sách "hôm nay" ở màn hình quầy tự làm mới để thấy cả lượt do máy/nhân viên khác tạo.
export function useAdminCheckIns(params, { refetchInterval } = {}) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminCheckInsApi.list(params),
    placeholderData: keepPreviousData,
    refetchInterval,
  });
}

// Tìm hội viên để check-in tay. Chỉ gọi khi đủ 2 ký tự (backend cũng trả rỗng nếu ngắn hơn).
export function useCheckInMemberSearch(term) {
  return useQuery({
    queryKey: [...KEY, "members", term],
    queryFn: () => adminCheckInsApi.searchMembers(term),
    enabled: term.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000,
  });
}

// Không toast ở đây: màn hình quầy hiển thị kết quả/lỗi ngay trong thẻ kết quả, trang tự xử lý.
// Chỉ lượt mới tạo (Admitted) mới làm đổi dữ liệu nên chỉ khi đó mới làm mới cache.
function useCheckInMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      if (result?.data?.outcome !== "Admitted") return;
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] }); // tổng lượt + lượt gần đây của hội viên
    },
  });
}

export const useScanCheckIn = () => useCheckInMutation(adminCheckInsApi.scan);
export const useManualCheckIn = () =>
  useCheckInMutation(adminCheckInsApi.manual);
