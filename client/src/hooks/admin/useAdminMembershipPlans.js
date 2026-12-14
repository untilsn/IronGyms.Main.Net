import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminMembershipPlansApi } from "@/api/admin/membershipPlansApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "membership-plans"];

// Số gói ít (vài đến vài chục) nên lấy hết một lần, lọc/sắp xếp/phân trang ở trình duyệt.
export function useAdminPlans() {
  return useQuery({
    queryKey: [...KEY, "list"],
    queryFn: () => adminMembershipPlansApi.list(),
  });
}

export function useAdminPlan(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminMembershipPlansApi.getById(id),
    enabled: Boolean(id),
  });
}

// Thành công: nạp lại danh sách + chi tiết admin, và cả danh sách gói công khai (trang Bảng giá, mua gói).
function usePlanMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["membership-plans"] });
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useCreatePlan = () =>
  usePlanMutation(adminMembershipPlansApi.create, "Tạo gói tập thất bại");

export const useUpdatePlan = () =>
  usePlanMutation(
    ({ id, payload }) => adminMembershipPlansApi.update(id, payload),
    "Cập nhật gói tập thất bại",
  );

export const useSetPlanStatus = () =>
  usePlanMutation(
    ({ id, isActive }) => adminMembershipPlansApi.setStatus(id, isActive),
    "Đổi trạng thái gói tập thất bại",
  );
