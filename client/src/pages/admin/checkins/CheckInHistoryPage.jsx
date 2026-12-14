import { useMemo, useState } from "react";

import { adminCheckInsApi } from "@/api/admin/checkInsApi";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import { useAdminCheckIns } from "@/hooks/admin/useAdminCheckIns";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { matchPreset } from "@/utils/dateRange";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { formatDate } from "@/utils/formatDateTime";
import { notify } from "@/utils/toast";

import {
  checkInColumns,
  checkInExportColumns,
} from "./components/checkInColumns";
import { getCheckInPresets } from "./components/checkInDatePresets";

// from/to rỗng = hôm nay (backend tự tính theo giờ VN).
const DEFAULTS = {
  search: "",
  method: "", // "" | QrCode | Manual
  from: "",
  to: "",
  page: 1,
  pageSize: 20,
};

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

export default function CheckInHistoryPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [exporting, setExporting] = useState(false);
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm

  const presets = getCheckInPresets();
  const activePreset = matchPreset(presets, params.from, params.to);

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      method: params.method || undefined,
      from: params.from || undefined,
      to: params.to || undefined,
      page: params.page,
      pageSize: params.pageSize,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminCheckIns(queryParams);
  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;

  const hasFilters = Boolean(
    params.search || params.method || params.from || params.to,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", method: "", from: "", to: "" });
  };

  const rangeLabel =
    presets.find((p) => p.value === activePreset)?.label ??
    (params.to && params.to !== params.from
      ? `${formatDate(params.from)} – ${formatDate(params.to)}`
      : formatDate(params.from || params.to));

  // Xuất TẤT CẢ kết quả đang lọc (không chỉ trang hiện tại).
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = await fetchAllPages(({ page, pageSize }) =>
        adminCheckInsApi.list({ ...queryParams, page, pageSize }),
      );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: checkInExportColumns,
        rows,
        filename: `lich-su-check-in-${new Date().toISOString().slice(0, 10)}`,
        title: `Lịch sử check-in - ${rangeLabel}`,
        sheetName: "Check-in",
      });
      notify.success(`Đã xuất ${rows.length} lượt check-in`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Lịch sử check-in"
        description="Các lượt vào phòng tập theo ngày, theo hội viên."
        actions={
          <Button to="/admin/checkins" size="sm" variant="outline">
            Mở màn hình quầy
          </Button>
        }
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Tìm theo tên, email, số điện thoại hội viên"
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
            className="inline-flex flex-wrap gap-1 rounded-lg border border-base-content/10 bg-base-200 p-1"
          >
            {presets.map((p) => (
              <button
                key={p.value}
                type="button"
                aria-pressed={activePreset === p.value}
                onClick={() => setParams({ from: p.from, to: p.to })}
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

          <label className="flex items-center gap-2 text-sm text-base-content/60">
            Từ ngày
            <input
              type="date"
              value={params.from}
              max={params.to || undefined}
              onChange={(e) => setParams({ from: e.target.value })}
              className={controlClass}
            />
            đến
            <input
              type="date"
              value={params.to}
              min={params.from || undefined}
              onChange={(e) => setParams({ to: e.target.value })}
              className={controlClass}
            />
          </label>

          <NativeSelect
            aria-label="Hình thức"
            value={params.method}
            onChange={(e) => setParams({ method: e.target.value })}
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
          lượt vào · {rangeLabel}
        </p>

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">
              Không tải được lịch sử check-in.
            </p>
            <Button size="sm" variant="ghost" onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={checkInColumns}
            data={items}
            getRowId={(c) => c.id}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters
                ? "Không có lượt check-in phù hợp bộ lọc"
                : "Chưa có lượt check-in nào trong ngày này"
            }
            page={params.page}
            pageSize={params.pageSize}
            totalCount={totalCount}
            onPageChange={(page) => setParams({ page })}
            onPageSizeChange={(pageSize) => setParams({ pageSize })}
          />
        )}
      </div>
    </>
  );
}
