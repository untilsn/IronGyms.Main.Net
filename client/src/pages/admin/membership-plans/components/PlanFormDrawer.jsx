import { useNavigate } from "react-router-dom";

import Button from "@/components/ui/Button";
import Drawer from "@/components/ui/Drawer";
import { useCreatePlan } from "@/hooks/admin/useAdminMembershipPlans";

import PlanForm from "./PlanForm";

const FORM_ID = "plan-create-form";

// Chỉ để THÊM gói. Xem và sửa nằm ở trang chi tiết /admin/membership-plans/:id.
// Cha render với key mới mỗi lần mở để form luôn reset.
export default function PlanFormDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const create = useCreatePlan();

  const handleSubmit = (payload) =>
    create.mutate(payload, {
      onSuccess: (result) => {
        onClose();
        // Tạo xong mở luôn trang chi tiết để admin kiểm tra lại.
        if (result?.data?.id) navigate(`/admin/membership-plans/${result.data.id}`);
      },
    });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      header={
        <span className="font-display text-lg font-bold uppercase">
          Thêm gói tập
        </span>
      }
    >
      <PlanForm formId={FORM_ID} onSubmit={handleSubmit} />

      <div className="mt-6 flex justify-end gap-2 border-t border-base-content/10 pt-4">
        <Button type="button" variant="ghost" fullWidth={false} onClick={onClose}>
          Huỷ
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          fullWidth={false}
          loading={create.isPending}
        >
          Tạo gói tập
        </Button>
      </div>
    </Drawer>
  );
}
