import { PayPalProvider } from "@paypal/react-paypal-js/sdk-v6";
import { usePayPalConfig } from "@/hooks/usePayments";

// Chỉ nạp PayPal SDK ở nơi thật sự cần thanh toán (không đặt ở main.jsx), và lấy clientId/môi trường
// từ backend để chỉ cấu hình ở MỘT chỗ (appsettings) - đổi sang Production không cần sửa client.
export default function PayPalSdkProvider({ children }) {
  const { data: config, isLoading, isError } = usePayPalConfig();

  if (isLoading) {
    return <div className="h-11 animate-pulse rounded-lg bg-base-300" />;
  }

  if (isError || !config?.clientId) {
    return (
      <p className="rounded-field bg-error/10 px-4 py-3 text-sm text-error">
        Thanh toán PayPal chưa được cấu hình, vui lòng chọn phương thức khác.
      </p>
    );
  }

  return (
    <PayPalProvider
      clientId={config.clientId}
      environment={config.environment}
      components={["paypal-payments"]}
      pageType="checkout"
    >
      {children}
    </PayPalProvider>
  );
}
