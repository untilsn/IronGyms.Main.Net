import { ShieldCheck } from "lucide-react";

// Thay cho form đổi mật khẩu: tài khoản đăng nhập bằng Google không có mật khẩu IronGyms.
export default function GoogleAccountCard() {
  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-6">
      <h2 className="mb-3 font-display text-sm font-bold tracking-widest text-primary uppercase">
        Đăng nhập
      </h2>
      <p className="flex items-start gap-3 text-sm text-base-content/70">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" />
        Tài khoản này đăng nhập bằng Google nên không có mật khẩu IronGyms. Để
        đổi mật khẩu hoặc tăng bảo mật, hãy quản lý trực tiếp trong tài khoản
        Google của bạn.
      </p>
    </section>
  );
}
