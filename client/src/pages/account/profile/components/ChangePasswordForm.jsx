import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import PasswordToggleButton from "@/components/ui/PasswordToggleButton";
import { changePasswordSchema } from "@/schemas/profileSchema";
import { useChangePassword } from "@/hooks/useProfile";
import { notify } from "@/utils/toast";

// Mỗi ô mật khẩu có trạng thái ẩn/hiện riêng.
function PasswordField({ label, register, error, autoComplete }) {
  const [visible, setVisible] = useState(false);
  return (
    <FormField
      label={label}
      register={register}
      error={error}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      placeholder="••••••••"
    >
      <PasswordToggleButton
        visible={visible}
        onToggle={() => setVisible((v) => !v)}
      />
    </FormField>
  );
}

export default function ChangePasswordForm() {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  const onSubmit = (values) => {
    changePassword.mutate(values, {
      onSuccess: (res) => {
        notify.success(res?.message ?? "Đã đổi mật khẩu");
        reset();
      },
      onError: (err) => notify.apiError(err, "Đổi mật khẩu thất bại"),
    });
  };

  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-6">
      <h2 className="mb-5 font-display text-sm font-bold tracking-widest text-primary uppercase">
        Đổi mật khẩu
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <PasswordField
          label="Mật khẩu hiện tại"
          register={register("currentPassword")}
          error={errors.currentPassword?.message}
          autoComplete="current-password"
        />
        <PasswordField
          label="Mật khẩu mới"
          register={register("newPassword")}
          error={errors.newPassword?.message}
          autoComplete="new-password"
        />
        <PasswordField
          label="Xác nhận mật khẩu mới"
          register={register("confirmPassword")}
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
        />

        <Button
          type="submit"
          fullWidth={false}
          loading={changePassword.isPending}
          className="rounded-lg px-8"
        >
          Đổi mật khẩu
        </Button>
      </form>
    </section>
  );
}
