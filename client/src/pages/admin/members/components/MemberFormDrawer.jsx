import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import Button from "@/components/ui/Button";
import Drawer from "@/components/ui/Drawer";
import FormField from "@/components/ui/FormField";
import { useCreateMember } from "@/hooks/admin/useAdminMembers";
import { memberCreateSchema } from "@/schemas/memberSchema";

// Chỉ dùng để THÊM hội viên. Xem và sửa hồ sơ nằm ở trang chi tiết /admin/members/:id.
// Cha render với key mới mỗi lần mở để form luôn reset.
export default function MemberFormDrawer({ open, onClose }) {
  const create = useCreateMember();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(memberCreateSchema),
    defaultValues: { fullName: "", email: "", phoneNumber: "", password: "" },
  });

  const onSubmit = (values) => create.mutate(values, { onSuccess: onClose });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      header={
        <span className="font-display text-lg font-bold uppercase">
          Thêm hội viên
        </span>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          label="Họ và tên"
          register={register("fullName")}
          error={errors.fullName?.message}
        />
        <FormField
          label="Email"
          type="email"
          register={register("email")}
          error={errors.email?.message}
        />
        <FormField
          label="Số điện thoại"
          register={register("phoneNumber")}
          error={errors.phoneNumber?.message}
          inputMode="tel"
          placeholder="0901234567"
        />
        <FormField
          label="Mật khẩu tạm"
          type="password"
          register={register("password")}
          error={errors.password?.message}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" fullWidth={false} onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" fullWidth={false} loading={create.isPending}>
            Tạo hội viên
          </Button>
        </div>
      </form>
    </Drawer>
  );
}
