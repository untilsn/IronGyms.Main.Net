import { useMemo, useState } from "react";

import { adminSchedulesApi } from "@/api/admin/schedulesApi";
import AdminFilterTile from "@/components/admin/AdminFilterTile";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminScheduleSummary,
  useAdminSchedules,
  useScheduleFilterOptions,
} from "@/hooks/admin/useAdminSchedules";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { notify } from "@/utils/toast";

import AdminCancelScheduleDialog from "./components/AdminCancelScheduleDialog";
import ScheduleDetailModal from "./components/ScheduleDetailModal";
import { getSchedulePresets } from "./components/scheduleDatePresets";
import {
  scheduleColumns,
  scheduleExportColumns,
} from "./components/scheduleColumns";
import { useScheduleActions } from "./useScheduleActions";

const DEFAULTS = {
  search: "",
  status: "", // "" | upcoming | awaiting | completed | noshow | cancelled
  trainerId: "",
  memberId: "", // chỉ dùng cho deep link từ trang khác (?memberId=...)
  from: "",
  to: "",
  sort: "startTime",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

const SORT_PRESETS = [
  { value: "startTime:desc", label: "Giờ tập mới nhất" },
  { value: "startTime:asc", label: "Giờ tập sớm nhất" },
  { value: "createdAt:desc", label: "Mới đặt nhất" },
  { value: "memberName:asc", label: "Tên hội viên A → Z" },
  { value: "trainerName:asc", label: "Tên PT A → Z" },
];

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

export default function AdminSchedulesPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [exporting, setExporting] = useState(false);
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [detailId, setDetailId] = useState(null);
  const actions = useScheduleActions();

  const change = (patch) => setParams(patch);

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      status: params.status || undefined,
      trainerId: params.trainerId || undefined,
      memberId: params.memberId || undefined,
      from: params.from || undefined,
      to: params.to || undefined,
      sort: params.sort,
      dir: params.dir,
      page: params.page,
      pageSize: params.pageSize,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminSchedules(queryParams);
  const { data: summary } = useAdminScheduleSummary();
  const { data: options } = useScheduleFilterOptions();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const trainers = options?.trainers ?? [];

  // Lấy buổi đang xem từ danh sách mới nhất: thao tác xong, dữ liệu nạp lại thì hộp chi tiết cũng cập nhật theo.
  const detail = items.find((s) => s.id === detailId) ?? null;

  const presets = getSchedulePresets();
  const activePreset =
    presets.find((p) => p.from === params.from && p.to === params.to)?.value ??
    null;

  const sorting = params.sort
    ? [{ id: params.sort, desc: params.dir === "desc" }]
    : [];
  const handleSortingChange = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next[0]) change({ sort: next[0].id, dir: next[0].desc ? "desc" : "asc" });
  };

  const hasFilters = Boolean(
    params.search ||
      params.status ||
      params.trainerId ||
      params.memberId ||
      params.from ||
      params.to,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    change({
      search: "",
      status: "",
      trainerId: "",
      memberId: "",
      from: "",
      to: "",
    });
  };

  // Chọn lại đúng ô đang chọn thì bỏ lọc. Buổi sắp tới xem từ gần đến xa, các trạng thái còn lại mới nhất trước.
  const applyTile = (status) => {
    const off = params.status === status;
    change({
      status: off ? "" : status,
      sort: "startTime",
      dir: !off && status === "upcoming" ? "asc" : "desc",
    });
  };

  // Xuất TẤT CẢ kết quả đang lọc (không chỉ trang hiện tại).
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = await fetchAllPages(({ page, pageSize }) =>
        adminSchedulesApi.list({ ...queryParams, page, pageSize }),
      );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: scheduleExportColumns,
        rows,
        filename: `lich-pt-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách lịch tập PT",
        sheetName: "Lịch PT",
      });
      notify.success(`Đã xuất ${rows.length} buổi tập`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  const tiles = [
    {
      status: "upcoming",
      label: "Sắp tới",
      tone: "info",
      value: summary?.upcoming,
      hint: summary ? `${summary.today} buổi hôm nay` : undefined,
    },
    {
      status: "awaiting",
      label: "Chờ xác nhận",
      tone: "warning",
      value: summary?.awaitingConfirm,
      hint: "Đã qua giờ, cần đánh dấu kết quả",
    },
    {
      status: "completed",
      label: "Đã hoàn thành",
      tone: "success",
      value: summary?.completed,
    },
    {
      status: "noshow",
      label: "Vắng mặt",
      tone: "error",
      value: summary?.noShow,
    },
    {
      status: "cancelled",
      label: "Đã huỷ",
      tone: "primary",
      value: summary?.cancelled,
      hint: summary ? `${summary.lateCancelled} huỷ muộn (mất buổi)` : undefined,
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Lịch PT"
        description="Toàn bộ buổi tập PT đã đặt - huỷ hộ và đánh dấu kết quả khi cần."
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {tiles.map((t) => (
            <AdminFilterTile
              key={t.status}
              label={t.label}
              tone={t.tone}
              value={t.value ?? "—"}
              hint={t.hint}
              selected={params.status === t.status}
              onClick={() => applyTile(t.status)}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => change({ search })}
            placeholder="Tìm theo tên, email, số điện thoại hội viên hoặc tên PT"
            className="min-w-64 flex-1"
          />
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={totalCount === 0}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
                onClick={() => change({ from: p.from, to: p.to })}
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

          <label className="flex flex-wrap items-center gap-2 text-sm text-base-content/60">
            Từ ngày
            <input
              type="date"
              value={params.from}
              max={params.to || undefined}
              onChange={(e) => change({ from: e.target.value })}
              className={controlClass}
            />
            đến
            <input
              type="date"
              value={params.to}
              min={params.from || undefined}
              onChange={(e) => change({ to: e.target.value })}
              className={controlClass}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <NativeSelect
            aria-label="Huấn luyện viên"
            value={params.trainerId}
            onChange={(e) => change({ trainerId: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi huấn luyện viên</option>
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.isActive ? "" : " (đã khoá)"}
              </option>
            ))}
          </NativeSelect>

          {params.memberId && (
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">
              Đang xem lịch của một hội viên
              <button
                type="button"
                aria-label="Bỏ lọc hội viên"
                className="cursor-pointer font-bold hover:text-primary/70"
                onClick={() => change({ memberId: "" })}
              >
                ×
              </button>
            </span>
          )}

          <NativeSelect
            aria-label="Sắp xếp"
            value={`${params.sort}:${params.dir}`}
            onChange={(e) => {
              const [sort, dir] = e.target.value.split(":");
              change({ sort, dir });
            }}
            className="ml-auto"
            selectClassName="w-auto"
          >
            {/* Sort theo cột khác bằng cách bấm tiêu đề cột, preset sẽ hiện trống */}
            {!SORT_PRESETS.some(
              (p) => p.value === `${params.sort}:${params.dir}`,
            ) && (
              <option value={`${params.sort}:${params.dir}`}>
                Theo cột đã chọn
              </option>
            )}
            {SORT_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </NativeSelect>

          {hasFilters && (
            <Button size="sm" variant="ghost" fullWidth={false} onClick={clearFilters}>
              Xoá bộ lọc
            </Button>
          )}
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">Không tải được lịch PT.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={scheduleColumns}
            data={items}
            getRowId={(s) => s.id}
            meta={{
              onView: (s) => setDetailId(s.id),
              onComplete: actions.askComplete,
              onNoShow: actions.askNoShow,
              onCancel: actions.askCancel,
              busy: actions.busy,
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters ? "Không có buổi tập phù hợp bộ lọc" : "Chưa có buổi tập PT nào được đặt"
            }
            sorting={sorting}
            onSortingChange={handleSortingChange}
            page={params.page}
            pageSize={params.pageSize}
            totalCount={totalCount}
            onPageChange={(page) => setParams({ page })}
            onPageSizeChange={(pageSize) => change({ pageSize })}
          />
        )}
      </div>

      <ScheduleDetailModal
        schedule={detail}
        busy={actions.busy}
        onClose={() => setDetailId(null)}
        onComplete={actions.askComplete}
        onNoShow={actions.askNoShow}
        onCancel={actions.askCancel}
      />

      <AdminCancelScheduleDialog
        schedule={actions.cancelTarget}
        isSubmitting={actions.cancelling}
        onClose={actions.closeCancel}
        onConfirm={actions.submitCancel}
      />
    </>
  );
}
