import { Camera, CameraOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/ui/Button";
import NativeSelect from "@/components/ui/NativeSelect";

// Camera thấy cùng một mã liên tục và hội viên thường còn giơ mã thêm vài giây sau khi được vào.
// Cùng một mã trong khoảng này chỉ gửi lên một lần.
const SAME_CODE_COOLDOWN_MS = 6000;
const SCAN_INTERVAL_MS = 120;
const DECODE_WIDTH = 800; // mặc định của thư viện chỉ 400px, mã QR nhỏ trong khung hình sẽ không đọc nổi
const HEALTH_INTERVAL_MS = 1000;
const BLANK_AFTER_CHECKS = 3;
const BLANK_STDDEV = 4; // độ lệch chuẩn độ sáng dưới mức này = hình gần như một màu

function describeError(e) {
  const name = e?.name;
  const message = typeof e === "string" ? e : (e?.message ?? "");

  if (!window.isSecureContext || !navigator.mediaDevices)
    return "Camera chỉ hoạt động trên https hoặc localhost. Mở trang bằng địa chỉ localhost hoặc dùng https.";
  if (name === "NotAllowedError" || /denied|permission/i.test(message))
    return "Trình duyệt đang chặn camera. Bấm biểu tượng ổ khoá cạnh địa chỉ trang, cho phép Camera rồi bấm Thử lại.";
  if (name === "NotFoundError" || /not found/i.test(message))
    return "Không tìm thấy camera trên thiết bị này.";
  if (name === "NotReadableError")
    return "Camera đang được ứng dụng khác sử dụng. Đóng ứng dụng đó rồi bấm Thử lại.";
  return "Không mở được camera.";
}

// Chỉ yêu cầu độ phân giải "nên có" (ideal), không ép min/max: một số camera, nhất là camera ảo hay
// điện thoại dùng làm webcam, trả hình hỏng khi bị ép một chế độ mà nó không hỗ trợ tốt.
async function openStream(deviceId) {
  const size = { width: { ideal: 1280 }, height: { ideal: 720 } };
  const video = deviceId
    ? { ...size, deviceId: { exact: deviceId } }
    : { ...size, facingMode: { ideal: "environment" } };

  try {
    return await navigator.mediaDevices.getUserMedia({ video, audio: false });
  } catch (e) {
    if (e?.name !== "OverconstrainedError") throw e;
    return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  }
}

// Độ lệch chuẩn độ sáng của một khung hình thu nhỏ: ~0 nghĩa là hình trống/một màu (xanh lá, đen...).
function frameSpread(ctx, video) {
  ctx.drawImage(video, 0, 0, 32, 18);
  const { data } = ctx.getImageData(0, 0, 32, 18);
  const luma = [];
  for (let i = 0; i < data.length; i += 4) {
    luma.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }
  const mean = luma.reduce((a, b) => a + b, 0) / luma.length;
  const variance = luma.reduce((a, b) => a + (b - mean) ** 2, 0) / luma.length;
  return Math.sqrt(variance);
}

function Overlay({ children }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-base-100/85 p-6 text-center text-sm">
      {children}
    </div>
  );
}

const corner = "absolute size-6 border-white/80";

// Quét QR bằng camera. Camera do mình mở (getUserMedia) để hiện hình xem trước và chọn/bật/tắt được;
// thư viện qr-scanner chỉ giải mã từng khung hình. Camera tắt hẳn khi bấm Tắt, đổi tab hoặc rời trang.
export default function CameraScanner({ busy, onScan }) {
  const videoRef = useRef(null);
  const handlerRef = useRef({ busy, onScan });
  const lastRef = useRef({ text: "", at: 0 });

  const [enabled, setEnabled] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const [blank, setBlank] = useState(false);
  const [detected, setDetected] = useState(false);
  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState(""); // camera người dùng chọn ("" = mặc định)
  const [activeId, setActiveId] = useState(""); // camera đang thực sự chạy

  // Callback giải mã chỉ tạo một lần nên đọc busy/onScan mới nhất qua ref.
  useEffect(() => {
    handlerRef.current = { busy, onScan };
  });

  // Dòng "Đã đọc được mã QR" tự tắt sau một lúc.
  useEffect(() => {
    if (!detected) return;
    const timer = setTimeout(() => setDetected(false), 1500);
    return () => clearTimeout(timer);
  }, [detected]);

  useEffect(() => {
    if (!enabled) return;

    const video = videoRef.current;
    let cancelled = false;
    let stream;
    let engine;
    let scanTimer;
    let healthTimer;

    const handleResult = (text) => {
      const { busy: isBusy, onScan: scan } = handlerRef.current;
      if (isBusy) return;

      const last = lastRef.current;
      const now = Date.now();
      if (text === last.text && now - last.at < SAME_CODE_COOLDOWN_MS) return;

      lastRef.current = { text, at: now };
      setDetected(true); // báo "đã đọc được mã" ngay, không chờ server trả lời
      scan(text);
    };

    (async () => {
      try {
        const { default: QrScanner } = await import("qr-scanner");
        if (cancelled) return;

        stream = await openStream(deviceId);
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        video.srcObject = stream;
        await video.play();
        if (cancelled) return;

        const track = stream.getVideoTracks()[0];
        track.addEventListener("ended", () => {
          if (!cancelled) setError("Camera đã bị ngắt kết nối.");
        });
        setActiveId(track.getSettings().deviceId ?? "");
        setReady(true);

        // Nhãn camera chỉ có sau khi đã được cấp quyền.
        const all = await navigator.mediaDevices.enumerateDevices();
        if (cancelled) return;
        setDevices(all.filter((d) => d.kind === "videoinput"));

        engine = await QrScanner.createQrEngine();
        if (cancelled) return;
        const canvas = document.createElement("canvas");

        const loop = async () => {
          if (cancelled) return;
          const w = video.videoWidth;
          const h = video.videoHeight;
          if (video.readyState >= 2 && w > 0 && !handlerRef.current.busy) {
            try {
              const scale = Math.min(1, DECODE_WIDTH / w);
              const result = await QrScanner.scanImage(video, {
                qrEngine: engine,
                canvas,
                scanRegion: {
                  x: 0,
                  y: 0,
                  width: w,
                  height: h,
                  downScaledWidth: Math.round(w * scale),
                  downScaledHeight: Math.round(h * scale),
                },
                returnDetailedScanResult: true,
              });
              const text = result.data?.trim();
              if (text && !cancelled) handleResult(text);
            } catch {
              // Khung hình này không có mã QR: bình thường, đọc tiếp khung sau.
            }
          }
          if (!cancelled) scanTimer = setTimeout(loop, SCAN_INTERVAL_MS);
        };
        loop();

        // Phát hiện camera trả hình trống/một màu (vd màn hình xanh lá của camera ảo hỏng) để báo cho người dùng.
        const healthCanvas = document.createElement("canvas");
        healthCanvas.width = 32;
        healthCanvas.height = 18;
        const healthCtx = healthCanvas.getContext("2d", {
          willReadFrequently: true,
        });
        let flat = 0;
        healthTimer = setInterval(() => {
          if (video.readyState < 2) return;
          flat = frameSpread(healthCtx, video) < BLANK_STDDEV ? flat + 1 : 0;
          setBlank(flat >= BLANK_AFTER_CHECKS);
        }, HEALTH_INTERVAL_MS);
      } catch (e) {
        if (!cancelled) setError(describeError(e));
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(scanTimer);
      clearInterval(healthTimer);
      stream?.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
      engine?.terminate?.();
    };
  }, [enabled, deviceId, attempt]);

  const resetState = () => {
    setReady(false);
    setError(null);
    setBlank(false);
    setDetected(false);
  };

  const toggle = () => {
    resetState();
    setEnabled((on) => !on);
  };
  const retry = () => {
    resetState();
    setAttempt((n) => n + 1);
  };
  const changeCamera = (id) => {
    resetState();
    setDeviceId(id);
  };

  const live = enabled && ready && !error;

  return (
    <div>
      <div className="relative mx-auto aspect-video w-full max-w-xl overflow-hidden rounded-box bg-black">
        <video
          ref={videoRef}
          muted
          playsInline
          className="size-full object-cover"
        />

        {live && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="relative aspect-square h-3/5">
              <span
                className={`${corner} top-0 left-0 rounded-tl-lg border-t-4 border-l-4`}
              />
              <span
                className={`${corner} top-0 right-0 rounded-tr-lg border-t-4 border-r-4`}
              />
              <span
                className={`${corner} bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4`}
              />
              <span
                className={`${corner} right-0 bottom-0 rounded-br-lg border-r-4 border-b-4`}
              />
            </div>
          </div>
        )}

        {live && detected && !busy && (
          <div className="absolute inset-x-0 top-3 flex justify-center">
            <span className="rounded-full bg-success px-3 py-1 text-xs font-semibold text-black">
              Đã đọc được mã QR
            </span>
          </div>
        )}

        {!enabled && (
          <Overlay>
            <CameraOff size={28} className="text-base-content/50" />
            <p>Camera đang tắt</p>
            <Button size="sm" leftIcon={<Camera size={14} />} onClick={toggle}>
              Bật camera
            </Button>
          </Overlay>
        )}
        {enabled && !ready && !error && <Overlay>Đang mở camera…</Overlay>}
        {enabled && error && (
          <Overlay>
            <p>{error}</p>
            <Button size="sm" variant="outline" onClick={retry}>
              Thử lại
            </Button>
          </Overlay>
        )}
        {live && busy && <Overlay>Đang kiểm tra gói tập…</Overlay>}
      </div>

      {live && blank && (
        <p
          role="alert"
          className="mx-auto mt-3 max-w-xl rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          Camera đang gửi hình trống hoặc chỉ một màu (như màn hình xanh lá),
          nên không đọc được mã. Thử chọn camera khác ở ô bên dưới; nếu đang
          dùng camera ảo hoặc điện thoại làm webcam, kiểm tra ứng dụng đó đã kết
          nối chưa.
        </p>
      )}

      <div className="mx-auto mt-4 flex max-w-xl flex-wrap items-center justify-between gap-3">
        <Button
          size="sm"
          variant={enabled ? "outline" : "primary"}
          leftIcon={enabled ? <CameraOff size={14} /> : <Camera size={14} />}
          onClick={toggle}
        >
          {enabled ? "Tắt camera" : "Bật camera"}
        </Button>

        {enabled && devices.length > 0 && (
          <NativeSelect
            aria-label="Chọn camera"
            value={deviceId || activeId}
            onChange={(e) => changeCamera(e.target.value)}
            selectClassName="w-auto max-w-64 py-1.5"
          >
            {devices.map((d, i) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${i + 1}`}
              </option>
            ))}
          </NativeSelect>
        )}
      </div>

      {live && !blank && (
        <p
          role="status"
          className="mx-auto mt-3 max-w-xl text-sm text-base-content/55"
        >
          Đưa mã QR vào khung hình, hệ thống tự quét khi nhìn thấy mã.
        </p>
      )}
    </div>
  );
}
