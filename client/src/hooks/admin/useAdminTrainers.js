import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminTrainersApi } from "@/api/admin/trainersApi";
import { useConfirm } from "@/hooks/useConfirm";
import { notify } from "@/utils/toast";

const KEY = ["admin", "trainers"];

export function useAdminTrainers(params) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => adminTrainersApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminTrainerSummary() {
  return useQuery({
    queryKey: [...KEY, "summary"],
    queryFn: adminTrainersApi.summary,
  });
}

export function useAdminTrainer(id) {
  return useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: () => adminTrainersApi.getById(id),
    enabled: Boolean(id),
  });
}

// Thành công: nạp lại mọi dữ liệu admin của PT, và cả danh sách PT công khai + slot của hội viên
// (khoá / mở khoá / đổi hồ sơ đều làm danh sách PT mà hội viên thấy thay đổi).
function useTrainerMutation(mutationFn, errorMessage) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: KEY });
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      if (result?.message) notify.success(result.message);
    },
    onError: (error) => notify.apiError(error, errorMessage),
  });
}

export const useCreateTrainer = () =>
  useTrainerMutation(adminTrainersApi.create, "Tạo tài khoản PT thất bại");

export const useUpdateTrainer = () =>
  useTrainerMutation(
    ({ id, payload }) => adminTrainersApi.update(id, payload),
    "Cập nhật huấn luyện viên thất bại",
  );

export const useSetTrainerStatus = () =>
  useTrainerMutation(
    ({ id, isActive }) => adminTrainersApi.setStatus(id, isActive),
    "Đổi trạng thái tài khoản PT thất bại",
  );

// Khoá / mở khoá có xác nhận. Dùng chung cho danh sách và trang chi tiết để lời cảnh báo
// (khoá PT sẽ huỷ các buổi sắp tới) luôn giống nhau ở cả hai nơi.
// trainer cần có: id, fullName, isActive, upcomingSessionCount.
export function useToggleTrainerStatus() {
  const confirm = useConfirm();
  const setStatus = useSetTrainerStatus();

  const toggle = async (trainer) => {
    const next = !trainer.isActive;
    const upcoming = trainer.upcomingSessionCount ?? 0;

    const ok = await confirm({
      title: next ? "Mở khoá tài khoản PT?" : "Khoá tài khoản PT?",
      description: next
        ? `PT "${trainer.fullName}" sẽ đăng nhập và nhận lịch dạy trở lại. Các buổi đã huỷ khi khoá sẽ không được khôi phục.`
        : `PT "${trainer.fullName}" sẽ bị đăng xuất khỏi mọi thiết bị và không thể đăng nhập cho tới khi được mở khoá.${
            upcoming > 0
              ? ` ${upcoming} buổi PT sắp tới sẽ bị huỷ và hoàn buổi cho hội viên.`
              : ""
          }`,
      confirmText: next ? "Mở khoá" : "Khoá tài khoản",
      variant: next ? "primary" : "danger",
    });

    if (ok) setStatus.mutate({ id: trainer.id, isActive: next });
  };

  return { toggle, isPending: setStatus.isPending };
}
