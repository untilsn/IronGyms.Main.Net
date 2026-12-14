import { useMemo, useState } from "react";
import { ArrowLeft, CalendarDays, Clock, History, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";

import DashboardCard, {
  CardEmpty,
} from "@/components/account/DashboardCard";
import Button from "@/components/ui/Button";
import NativeSelect from "@/components/ui/NativeSelect";
import StatusBadge from "@/components/ui/StatusBadge";
import { useMyCheckIns, useMyCheckInSummary } from "@/hooks/useCheckIn";
import { cn } from "@/utils/cn";
import { getCheckInMethod } from "@/utils/checkInStatus";
import { getDatePresets, matchPreset } from "@/utils/dateRange";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { formatDate, formatDateTime } from "@/utils/formatDateTime";
import {
  formatDayLong,
  formatDayMonth,
  formatTime,
  toVnDateKey,
} from "@/utils/scheduleTime";

const PAGE_SIZE = 10;

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

function StatTile({ icon: Icon, label, value, hint, loading }) {
  return (
    <div className="rounded-box border border-base-content/10 bg-base-200 p-5">
      <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-base-content/50 uppercase">
        <Icon size={14} className="text-primary" />
        {label}
      </div>
      {loading ? (
        <div className="mt-3 h-9 w-24 animate-pulse rounded bg-base-300" />
      ) : (
        <p className="mt-2 font-display text-3xl font-black tracking-tight">
          {value}
        </p>
      )}
      {hint && !loading && (
        <p className="mt-1 text-xs text-base-content/50">{hint}</p>
      )}
    </div>
  );
}

function CheckInRow({ item }) {
  const dateKey = toVnDateKey(item.checkedInAt);
  const [day, month] = formatDayMonth(dateKey).split("/");

  return (
    <li className="flex items-center gap-4 rounded-box border border-base-content/10 bg-base-100/40 p-4">
      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-field bg-base-300">
        <span className="font-display text-2xl leading-none font-black">
          {day}
        </span>
        <span className="mt-0.5 text-[11px] text-base-content/50">
          Tháng {month}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-lg font-bold tracking-wide tabular-nums">
            {formatTime(item.checkedInAt)}
          </p>
          <StatusBadge config={getCheckInMethod(item.method)} />
        </div>
        <p className="text-sm text-base-content/60 capitalize">
          {formatDayLong(dateKey)}
        </p>
        {item.planName && (
          <p className="mt-1 truncate text-xs text-base-content/50">
            Gói: {item.planName}
          </p>
        )}
      </div>
    </li>
  );
}

export default function CheckInHistoryPage() {
  // from/to rỗng = toàn thời gian (khác trang lịch sử của quầy: rỗng = hôm nay).
  const [range, setRange] = useState({ from: "", to: "" });
  const [method, setMethod] = useState("");
  const [page, setPage] = useState(1);

  const presets = getDatePresets();
  const activePreset = matchPreset(presets, range.from, range.to);

  const queryParams = useMemo(
    () => ({
      from: range.from || undefined,
      to: range.to || undefined,
      method: method || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    [range, method, page],
  );

  const { data, isLoading, isError, refetch, isPlaceholderData } =
    useMyCheckIns(queryParams);
  const { data: summary, isLoading: summaryLoading } = useMyCheckInSummary();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasFilters = Boolean(range.from || range.to || method);

  const changeRange = (next) => {
    setRange((prev) => ({ ...prev, ...next }));
    setPage(1);
  };

  const clearFilters = () => {
    setRange({ from: "", to: "" });
    setMethod("");
    setPage(1);
  };

  const rangeLabel =
    presets.find((p) => p.value === activePreset)?.label ??
    (range.from && range.to && range.from !== range.to
      ? `${formatDate(range.from)} – ${formatDate(range.to)}`
      : formatDate(range.from || range.to));

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/dashboard/checkin"
          className="mb-3 inline-flex items-center gap-1.5 text-xs text-base-content/50 transition-colors hover:text-primary"
        >
          <ArrowLeft size={12} />
          Check-in
        </Link>

        <p className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">
          Tập luyện
        </p>
        <h1 className="font-display text-3xl font-black tracking-tight uppercase md:text-4xl">
          Lịch sử check-in
        </h1>
        <p className="mt-2 text-sm text-base-content/60">
          Các lần bạn đã vào phòng tập.
        </p>
      </div>

      {/* Thống kê */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile
          icon={History}
          label="Tổng lượt"
          loading={summaryLoading}
          value={summary?.totalCount ?? 0}
          hint="Từ trước đến nay"
        />
        <StatTile
          icon={CalendarDays}
          label="Tháng này"
          loading={summaryLoading}
          value={`${summary?.thisMonthDays ?? 0} ngày`}
          hint={`${summary?.thisMonthCount ?? 0} lượt check-in`}
        />
        <StatTile
          icon={Clock}
          label="Lần gần nhất"
          loading={summaryLoading}
          value={
            summary?.lastCheckInAt
              ? formatDayMonth(toVnDateKey(summary.lastCheckInAt))
              : "—"
          }
          hint={
            summary?.lastCheckInAt
              ? formatDateTime(summary.lastCheckInAt)
              : "Bạn chưa có lượt nào"
          }
        />
      </div>

      <DashboardCard title="Các lượt vào phòng tập" icon={ScanLine}>
        {/* Bộ lọc */}
        <div className="mb-5 space-y-3">
          <div
            role="group"
            aria-label="Khoảng ngày"
            className="inline-flex max-w-full flex-wrap gap-1 rounded-lg border border-base-content/10 bg-base-100 p-1"
          >
            {presets.map((p) => (
              <button
                key={p.value}
                type="button"
                aria-pressed={activePreset === p.value}
                onClick={() => changeRange({ from: p.from, to: p.to })}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/40",
                  activePreset === p.value
                    ? "bg-primary/15 text-primary"
                    : "text-base-content/60 hover:text-base-content",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex flex-wrap items-center gap-2 text-sm text-base-content/60">
              Từ ngày
              <input
                type="date"
                value={range.from}
                max={range.to || undefined}
                onChange={(e) => changeRange({ from: e.target.value })}
                className={controlClass}
              />
              đến
              <input
                type="date"
                value={range.to}
                min={range.from || undefined}
                onChange={(e) => changeRange({ to: e.target.value })}
                className={controlClass}
              />
            </label>

            <NativeSelect
              aria-label="Hình thức"
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              selectClassName="w-auto"
            >
              <option value="">Mọi hình thức</option>
              <option value="QrCode">Quét QR</option>
              <option value="Manual">Nhập tay</option>
            </NativeSelect>

            {hasFilters && (
              <Button size="sm" variant="ghost" onClick={clearFilters}>
                Xoá bộ lọc
              </Button>
            )}
          </div>

          <p className="text-sm text-base-content/60" aria-live="polite">
            <span className="font-semibold text-base-content tabular-nums">
              {isLoading ? "—" : totalCount}
            </span>{" "}
            lượt · {rangeLabel}
          </p>
        </div>

        {/* Danh sách */}
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-box bg-base-300" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-error">Không tải được lịch sử check-in.</p>
            <Button
              size="sm"
              variant="outline"
              fullWidth={false}
              onClick={() => refetch()}
              className="rounded-lg"
            >
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <CardEmpty
            icon={History}
            text={
              hasFilters
                ? "Không có lượt check-in nào phù hợp bộ lọc."
                : "Bạn chưa có lượt check-in nào. Hãy đưa mã QR cho nhân viên quét khi đến phòng tập."
            }
            action={
              !hasFilters && (
                <Button
                  to="/dashboard/checkin"
                  size="sm"
                  fullWidth={false}
                  className="rounded-lg"
                >
                  Mở mã QR
                </Button>
              )
            }
          />
        ) : (
          <>
            <ul
              className={cn(
                "space-y-3 transition-opacity",
                isPlaceholderData && "opacity-60",
              )}
            >
              {items.map((item) => (
                <CheckInRow key={item.id} item={item} />
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Trước
                </Button>
                <span className="text-sm text-base-content/60">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Sau →
                </Button>
              </div>
            )}
          </>
        )}
      </DashboardCard>
    </div>
  );
}
