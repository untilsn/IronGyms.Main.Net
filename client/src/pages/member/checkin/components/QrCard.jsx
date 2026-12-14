import { RefreshCw } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";

import Button from "@/components/ui/Button";
import { cn } from "@/utils/cn";
import { notify } from "@/utils/toast";

const WARN_SECONDS = 10;

// Mã QR cần nền sáng, module tối và vùng yên tĩnh xung quanh thì máy quét mới đọc chắc,
// nên luôn đặt trong khung trắng dù giao diện đang ở nền tối.
export default function QrCard({
  token,
  remaining,
  lifetime,
  error,
  pending,
  onRefresh,
}) {
  const [copied, setCopied] = useState(false);
  const expired = Boolean(token) && remaining === 0;
  const soon = remaining > 0 && remaining <= WARN_SECONDS;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error("Không sao chép được, hãy bôi đen mã rồi sao chép thủ công");
    }
  };

  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-5 sm:p-6">
      <div className="relative mx-auto aspect-square w-full max-w-72 rounded-box bg-white p-4">
        {token ? (
          <QRCodeSVG
            value={token}
            size={256}
            level="M"
            marginSize={0}
            bgColor="#ffffff"
            fgColor="#000000"
            className={cn("size-full", expired && "opacity-10")}
            role="img"
            aria-label="Mã QR check-in"
          />
        ) : (
          <div
            className={cn(
              "size-full rounded",
              !error && "animate-pulse bg-neutral-200",
            )}
          />
        )}

        {(expired || (error && !token)) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-box bg-base-100/90 p-4 text-center">
            <p className="text-sm font-medium">{error ?? "Mã đã hết hạn"}</p>
            <Button
              size="sm"
              leftIcon={<RefreshCw size={14} />}
              loading={pending}
              onClick={onRefresh}
            >
              Tạo mã mới
            </Button>
          </div>
        )}
      </div>

      <div className="mx-auto mt-5 max-w-72">
        <div
          aria-hidden="true"
          className="h-1 overflow-hidden rounded-full bg-base-content/10"
        >
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-1000 ease-linear",
              soon ? "bg-warning" : "bg-primary",
            )}
            style={{
              width: lifetime ? `${(remaining / lifetime) * 100}%` : "0%",
            }}
          />
        </div>
        <p className="mt-3 min-h-5 text-center text-sm text-base-content/60">
          {token && remaining > 0
            ? `Mã tự đổi sau ${remaining} giây`
            : pending
              ? "Đang tạo mã…"
              : null}
        </p>
        <p className="mt-1 text-center text-xs text-base-content/40">
          Tăng độ sáng màn hình để máy quét đọc dễ hơn.
        </p>
      </div>

      {/* Mã dạng chữ chính là nội dung của QR: dùng khi máy quét không đọc được hoặc cần dán vào ô nhập ở quầy. */}
      {token && (
        <details className="mx-auto mt-5 max-w-72 text-sm">
          <summary className="cursor-pointer text-center text-base-content/55 hover:text-base-content">
            Không quét được? Xem mã dạng chữ
          </summary>
          <div className="mt-3 rounded-lg border border-base-content/10 bg-base-100 p-3">
            <code className="block font-mono text-xs break-all select-all">
              {token}
            </code>
            <p className="mt-2 text-xs text-base-content/45">
              Mã đổi sau mỗi ít phút, nên sao chép xong hãy dùng ngay.
            </p>
            <Button size="xs" variant="outline" className="mt-3" onClick={copy}>
              {copied ? "Đã sao chép" : "Sao chép mã"}
            </Button>
          </div>
        </details>
      )}
    </section>
  );
}
