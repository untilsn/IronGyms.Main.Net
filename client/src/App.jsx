import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { PrimeReactProvider } from "primereact/api";
import { useEffect } from "react";

import AppRoutes from "./router/AppRouter";
import { profileApi } from "./api/profileApi";
import { useAuthStore } from "./store/useAuthStore";
import { refreshSession } from "./utils/refreshSession";
import ConfirmProvider from "./components/ui/ConfirmProvider";

let hasBootstrapped = false;
export default function App() {
  useEffect(() => {
    if (hasBootstrapped) return;
    hasBootstrapped = true;

    async function bootstrap() {
      try {
        // Khu /admin dùng cookie refresh riêng nên chọn cửa theo đường dẫn lúc mở trang.
        const { accessToken, area } = await refreshSession(
          window.location.pathname,
        );
        useAuthStore.getState().setAccessToken(accessToken, area);

        const user = await profileApi.getMe();
        useAuthStore.getState().setAuth({ accessToken, user, area });
      } catch {
        useAuthStore.getState().clearAuth();
      }
    }

    bootstrap();
  }, []);

  const isChecking = useAuthStore((state) => state.isChecking);

  if (isChecking) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-sm text-gray-500">Đang tải...</span>
      </div>
    );
  }
  return (
    <PrimeReactProvider>
      <BrowserRouter>
        <ConfirmProvider>
          <AppRoutes />
        </ConfirmProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { fontFamily: "var(--font-sans)" },
          }}
        />
      </BrowserRouter>
    </PrimeReactProvider>
  );
}
