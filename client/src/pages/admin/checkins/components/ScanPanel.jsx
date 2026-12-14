import { Camera, Keyboard, Loader2, ScanLine, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import { useCheckInMemberSearch } from "@/hooks/admin/useAdminCheckIns";
import { useDebounce } from "@/hooks/useDebounce";
import { getCheckInPhase } from "@/utils/checkInStatus";
import { cn } from "@/utils/cn";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";

import CameraScanner from "./CameraScanner";

// camera: webcam/camera máy tính bảng. scan: máy quét QR cầm tay (như bàn phím) hoặc dán nội dung mã.
// manual: không có mã QR thì tìm hội viên rồi cho vào tay.
const MODES = [
  { value: "camera", label: "Camera", icon: Camera },
  { value: "scan", label: "Máy quét / dán mã", icon: ScanLine },
  { value: "manual", label: "Tìm hội viên", icon: Keyboard },
];

// Nhớ cách quét lần trước: quầy có máy quét cầm tay không cần mở camera mỗi lần vào trang.
const MODE_KEY = "irongyms.checkin.mode";
const readMode = () => {
  try {
    const saved = localStorage.getItem(MODE_KEY);
    return MODES.some((m) => m.value === saved) ? saved : "camera";
  } catch {
    return "camera";
  }
};

const MIN_SEARCH = 2;

// Góc khung ngắm: chỉ để báo "đây là chỗ quét", không mang dữ liệu.
const corner = "absolute size-5 border-primary/60";

// Máy quét mã vạch/QR hoạt động như bàn phím: gõ nội dung mã rồi nhấn Enter. Vì vậy ô nhập phải
// luôn giữ focus - mất focus là lượt quét sau rơi vào hư không.
function ScanInput({ busy, onScan }) {
  const inputRef = useRef(null);
  const [value, setValue] = useState("");

  // Focus lúc mở và mỗi khi xử lý xong một lượt.
  useEffect(() => {
    if (!busy) inputRef.current?.focus();
  }, [busy]);

  const submit = (e) => {
    e.preventDefault();
    const token = value.trim();
    if (!token || busy) return;
    setValue(""); // xoá ngay để lượt quét kế tiếp không bị nối vào mã cũ
    onScan(token);
  };

  return (
    <form onSubmit={submit}>
      <div className="relative rounded-box border border-base-content/10 bg-base-100 px-6 py-10 md:px-10">
        <span
          aria-hidden="true"
          className={cn(
            corner,
            "top-3 left-3 rounded-tl-md border-t-2 border-l-2",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            corner,
            "top-3 right-3 rounded-tr-md border-t-2 border-r-2",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            corner,
            "bottom-3 left-3 rounded-bl-md border-b-2 border-l-2",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            corner,
            "right-3 bottom-3 rounded-br-md border-r-2 border-b-2",
          )}
        />

        <label
          htmlFor="checkin-scan"
          className="mb-3 block text-center text-sm text-base-content/60"
        >
          Đưa mã QR vào máy quét, hoặc dán nội dung mã rồi nhấn Enter
        </label>
        <input
          id="checkin-scan"
          ref={inputRef}
          type="text"
          value={value}
          readOnly={busy}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Nội dung mã QR"
          onChange={(e) => setValue(e.target.value)}
          // Bấm ra vùng trống (không phải nút/ô khác) thì kéo focus về lại ô quét.
          onBlur={(e) => {
            if (!e.relatedTarget)
              setTimeout(() => inputRef.current?.focus(), 0);
          }}
          className={cn(
            fieldBaseClass,
            fieldNormalClass,
            "py-4 text-center text-lg font-medium tracking-wide",
          )}
        />

        <p
          role="status"
          className="mt-4 flex items-center justify-center gap-2 text-sm text-base-content/55"
        >
          {busy ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Đang kiểm tra gói tập…
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-success motion-safe:animate-pulse"
              />
              Sẵn sàng quét
            </>
          )}
        </p>
      </div>
    </form>
  );
}

function ManualSearch({ busy, onPick }) {
  const [query, setQuery] = useState("");
  const term = useDebounce(query.trim(), 300);
  const { data: members = [], isFetching } = useCheckInMemberSearch(term);

  const ready = term.length >= MIN_SEARCH;
  // query đã đổi nhưng term (sau debounce) chưa kịp theo: đang chờ gõ xong.
  const typing = query.trim() !== term;

  const pick = async (memberId) => {
    await onPick(memberId);
    setQuery("");
  };

  return (
    <div>
      <div className="relative">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base-content/40"
        />
        <input
          type="text"
          role="searchbox"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm hội viên theo tên, số điện thoại, email"
          aria-label="Tìm hội viên"
          className={cn(fieldBaseClass, fieldNormalClass, "py-3 pl-10")}
        />
      </div>

      <div className="mt-4" aria-live="polite">
        {!ready ? (
          <p className="py-8 text-center text-sm text-base-content/45">
            Nhập ít nhất {MIN_SEARCH} ký tự để tìm hội viên.
          </p>
        ) : typing || (isFetching && members.length === 0) ? (
          <p className="py-8 text-center text-sm text-base-content/45">
            Đang tìm…
          </p>
        ) : members.length === 0 ? (
          <p className="py-8 text-center text-sm text-base-content/45">
            Không tìm thấy hội viên phù hợp.
          </p>
        ) : (
          <ul className="divide-y divide-base-content/10 overflow-hidden rounded-box border border-base-content/10">
            {members.map((m) => (
              <li
                key={m.memberId}
                className="flex items-center gap-3 px-4 py-3"
              >
                <Avatar
                  src={m.avatarUrl}
                  name={m.fullName}
                  className="size-10"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{m.fullName}</p>
                  <p className="truncate text-xs text-base-content/45">
                    {m.phone || m.email}
                  </p>
                </div>
                <Pill
                  cfg={getCheckInPhase(m.phase)}
                  className="hidden sm:inline-flex"
                />
                {/* Vẫn cho bấm khi gói không còn hiệu lực: backend sẽ từ chối và thẻ kết quả nói rõ lý do. */}
                <Button
                  size="xs"
                  variant={m.phase === "Active" ? "primary" : "outline"}
                  disabled={busy}
                  onClick={() => pick(m.memberId)}
                >
                  Cho vào
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ScanPanel({ busy, onScan, onManual }) {
  const [mode, setMode] = useState(readMode);

  const changeMode = (value) => {
    setMode(value);
    try {
      localStorage.setItem(MODE_KEY, value);
    } catch {
      // Không lưu được thì lần sau dùng mặc định.
    }
  };

  return (
    <section className="rounded-box border border-base-content/10 bg-base-200 p-4 md:p-6">
      <div
        role="group"
        aria-label="Cách check-in"
        className="mb-5 inline-flex rounded-lg border border-base-content/10 bg-base-100 p-1"
      >
        {MODES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => changeMode(value)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
              mode === value
                ? "bg-primary/15 text-primary"
                : "text-base-content/60 hover:text-base-content",
            )}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {mode === "camera" ? (
        <CameraScanner busy={busy} onScan={onScan} />
      ) : mode === "scan" ? (
        <ScanInput busy={busy} onScan={onScan} />
      ) : (
        <ManualSearch busy={busy} onPick={onManual} />
      )}
    </section>
  );
}
