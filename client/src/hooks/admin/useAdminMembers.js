import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminMembersApi } from "@/api/admin/membersApi";
import { notify } from "@/utils/toast";

const KEY = ["admin", "members"];

export function useAdminMembers(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminMembersApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminMember(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminMembersApi.getById(id),
    enabled: Boolean(id),
  });
}

// Dùng chung: thành công thì nạp lại cả danh sách lẫn chi tiết, báo toast.
function useMemberMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useCreateMember = () =>
  useMemberMutation(adminMembersApi.create, "Thêm hội viên thất bại");

export const useUpdateMember = () =>
  useMemberMutation(
    ({ id, payload }) => adminMembersApi.update(id, payload),
    "Cập nhật hội viên thất bại",
  );

export const useSetMemberStatus = () =>
  useMemberMutation(
    ({ id, isActive }) => adminMembersApi.setStatus(id, isActive),
    "Đổi trạng thái tài khoản thất bại",
  );
