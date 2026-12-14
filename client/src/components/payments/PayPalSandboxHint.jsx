import { useState } from "react";
import { Check, Copy, FlaskConical } from "lucide-react";

import { usePayPalConfig } from "@/hooks/usePayments";
import { notify } from "@/utils/toast";

// Làm tròn giống backend (PayPalClient.ConvertVndToUsd): 2 số lẻ, tối thiểu 0.01 USD.
const toUsd = (vnd, rate) =>
  Math.max(0.01, Math.round((vnd / (rate || 25000)) * 100) / 100);

function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      notify.error("Không sao chép được, hãy bôi đen và copy thủ công");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span className="w-16 shrink-0 text-xs text-base-content/50">
        {label}
      </span>
      <code className="min-w-0 flex-1 rounded-field bg-base-300 px-3 py-2 text-xs break-all select-all">
        {value}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={`Sao chép ${label.toLowerCase()}`}
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-field border border-base-content/15 transition-colors hover:border-primary hover:text-primary"
      >
        {copied ? (
          <Check size={14} className="text-success" />
        ) : (
          <Copy size={14} />
        )}
      </button>
    </div>
  );
}

// Khối hướng dẫn thử PayPal Sandbox: hiện tài khoản người mua dùng chung để ai cũng copy đăng nhập vào popup.
// Backend chỉ trả tài khoản này khi đang chạy Sandbox, nên lên Production khối này tự biến mất.
export default function PayPalSandboxHint({ amountVnd }) {
  const { data: config } = usePayPalConfig();

  if (config?.environment !== "sandbox") return null;

  const buyer = config.sandboxBuyer;
  const usd = amountVnd ? toUsd(amountVnd, config.vndToUsdRate) : null;

  return (
    <div className="space-y-3 rounded-box border border-warning/30 bg-warning/10 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-warning">
        <FlaskConical size={16} />
        Chế độ thử nghiệm (PayPal Sandbox)
      </p>
      <p className="text-xs text-base-content/70">
        Không trừ tiền thật.
        {usd !== null &&
          ` PayPal tính bằng USD, đơn này quy đổi ≈ $${usd.toFixed(2)} (1 USD = ${config.vndToUsdRate.toLocaleString("vi-VN")}₫).`}
      </p>

      {buyer && (
        <div className="space-y-2">
          <p className="text-xs text-base-content/70">
            Đăng nhập trong cửa sổ PayPal bằng tài khoản dùng chung:
          </p>
          <CopyField label="Email" value={buyer.email} />
          <CopyField label="Mật khẩu" value={buyer.password} />
        </div>
      )}
    </div>
  );
}
