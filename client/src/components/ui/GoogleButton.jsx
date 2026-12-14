// Nút đăng nhập Google dạng popup (Google Identity Services qua @react-oauth/google).
// Popup trả về authorization code -> gửi cho backend (POST /auth/google) đổi lấy phiên đăng nhập.
// Chỉ dành cho Member: backend từ chối email thuộc tài khoản mật khẩu hoặc Trainer/Staff/Admin.
import { useGoogleLogin } from "@react-oauth/google";
import { useGoogleAuth } from "@/hooks/useAuth";
import { notify } from "@/utils/toast";
import Button from "./Button";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleButton({ label = "Tiếp tục với Google" }) {
  const googleAuth = useGoogleAuth();

  const startGoogleLogin = useGoogleLogin({
    flow: "auth-code",
    ux_mode: "popup",
    // Luôn cho chọn tài khoản, tránh tự đăng nhập nhầm tài khoản Google đang mở sẵn trên trình duyệt.
    select_account: true,
    onSuccess: ({ code }) => googleAuth.mutate(code),
    // Lỗi từ Google. Người dùng bấm "Hủy" ở màn hình đồng ý (access_denied) thì im lặng, không báo lỗi.
    onError: (error) => {
      if (error?.error === "access_denied") return;
      notify.error("Không thể đăng nhập bằng Google, vui lòng thử lại");
    },
    // Lỗi ngoài OAuth: tự đóng popup thì bỏ qua, popup bị chặn thì hướng dẫn mở lại.
    onNonOAuthError: ({ type }) => {
      if (type === "popup_failed_to_open") {
        notify.error(
          "Trình duyệt đang chặn cửa sổ đăng nhập Google, hãy cho phép popup rồi thử lại",
        );
      }
    },
  });

  const handleClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      notify.error("Đăng nhập Google chưa được cấu hình");
      return;
    }
    // Phải gọi trực tiếp trong sự kiện click, nếu không trình duyệt sẽ chặn popup.
    startGoogleLogin();
  };

  return (
    <Button
      onClick={handleClick}
      loading={googleAuth.isPending}
      variant="outline"
      fullWidth
      className="normal-case"
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path
          fill="#FFC107"
          d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.5 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.4-.4-3.5z"
        />
        <path
          fill="#FF3D00"
          d="M6.3 14.7l6.6 4.8C14.7 15.9 19 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.5 6.1 29.5 4 24 4 16 4 9.2 8.5 6.3 14.7z"
        />
        <path
          fill="#4CAF50"
          d="M24 44c5.4 0 10.3-2.1 14-5.5l-6.5-5.5c-2.1 1.5-4.7 2.4-7.5 2.4-5.3 0-9.7-3.4-11.3-8l-6.6 5.1C9.2 39.5 16 44 24 44z"
        />
        <path
          fill="#1976D2"
          d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.5l6.5 5.5C41.4 35.9 44 30.4 44 24c0-1.2-.1-2.4-.4-3.5z"
        />
      </svg>
      {label}
    </Button>
  );
}
