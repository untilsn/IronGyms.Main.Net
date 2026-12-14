import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft } from "lucide-react";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import PasswordToggleButton from "@/components/ui/PasswordToggleButton";
import { useAdminLogin } from "@/hooks/admin/useAdminAuth";
import { loginSchema } from "@/schemas/authSchema";

// Những mục có trong khu quản trị - nội dung thật, giúp người dùng biết mình đang vào đâu.
const AREAS = [
  { name: "Thanh toán và gói tập", hint: "Xác nhận thanh toán, theo dõi đăng ký" },
  { name: "Check-in tại quầy", hint: "Cho hội viên vào phòng tập" },
  { name: "Lịch PT", hint: "Buổi tập, huỷ hộ, đánh dấu kết quả" },
  { name: "Cửa hàng", hint: "Sản phẩm và đơn hàng" },
];

// Lấy thông báo lỗi hiển thị trên form: ưu tiên message của server (sai mật khẩu, bị khoá, không có quyền...),
// không có response nghĩa là không tới được máy chủ.
function getErrorMessage(error) {
  if (!error) return null;
  if (!error.response) return "Không kết nối được máy chủ. Vui lòng thử lại.";
  return error.response.data?.message || "Đăng nhập thất bại. Vui lòng thử lại.";
}

function Brand({ className }) {
  return (
    <p className={className}>
      <span className="font-display text-2xl font-bold tracking-tight uppercase">
        Iron<span className="text-primary">Gyms</span>
      </span>
      <span className="ml-2.5 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-primary uppercase">
        Quản trị
      </span>
    </p>
  );
}

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const loginMutation = useAdminLogin();
  const onSubmit = (values) => loginMutation.mutate(values);
  const errorMessage = getErrorMessage(loginMutation.error);

  return (
    <div className="grid min-h-dvh bg-base-100 lg:grid-cols-2">
      {/* Cột trái (chỉ desktop): cùng ngôn ngữ với sidebar quản trị - nền sâu nhất, đường kẻ mảnh, số thứ tự */}
      <aside className="hidden flex-col justify-between border-r border-base-content/10 bg-base-50 p-12 lg:flex">
        <Brand />

        <div>
          <div className="border-l-2 border-primary pl-5">
            <h2 className="heading-vn font-display text-4xl font-bold tracking-wide uppercase xl:text-5xl">
              Khu vực
              <br />
              quản trị
            </h2>
            <p className="mt-3 max-w-sm text-sm text-base-content/55">
              Dành cho quản trị viên và nhân viên IronGyms.
            </p>
          </div>

          <ol className="mt-12 max-w-md divide-y divide-base-content/10 border-y border-base-content/10">
            {AREAS.map(({ name, hint }, index) => (
              <li key={name} className="flex items-baseline gap-5 py-3.5">
                <span className="font-display text-sm text-base-content/30 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-sm font-medium">{name}</span>
                  <span className="block text-xs text-base-content/45">
                    {hint}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-xs text-base-content/30">
          © {new Date().getFullYear()} IronGyms
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Brand className="mb-10 lg:hidden" />

          <h1 className="heading-vn font-display text-3xl font-bold tracking-wide uppercase">
            Đăng nhập quản trị
          </h1>
          <p className="mt-2 text-sm text-base-content/55">
            Dùng tài khoản Admin hoặc Nhân viên do quản trị viên cấp.
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-field border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              {errorMessage}
            </p>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            <FormField
              label="Email"
              register={register("email")}
              error={errors.email?.message}
              type="email"
              autoComplete="username"
              placeholder="ten@irongyms.vn"
              autoFocus
            />

            <FormField
              label="Mật khẩu"
              register={register("password")}
              error={errors.password?.message}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
            >
              <PasswordToggleButton
                visible={showPassword}
                onToggle={() => setShowPassword((visible) => !visible)}
              />
            </FormField>

            <Button
              type="submit"
              fullWidth
              loading={loginMutation.isPending}
              className="mt-2"
            >
              Đăng nhập
            </Button>
          </form>

          <div className="mt-8 space-y-3 border-t border-base-content/10 pt-6 text-sm text-base-content/55">
            <p>
              Là hội viên hoặc huấn luyện viên?{" "}
              <Link
                to="/login"
                className="font-medium text-primary hover:underline"
              >
                Đăng nhập tại đây
              </Link>
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs transition-colors hover:text-base-content"
            >
              <ArrowLeft size={12} />
              Về website
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
