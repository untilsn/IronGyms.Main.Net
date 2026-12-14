import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminStatTile from "@/components/admin/AdminStatTile";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import { useAdminPlanRevenue } from "@/hooks/admin/useAdminPlanRevenue";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { getDatePresets, matchPreset } from "@/utils/dateRange";
import { exportData } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { formatCurrency } from "@/utils/formatCurrency";
import { foldVietnamese } from "@/utils/searchText";
import { notify } from "@/utils/toast";

import {
  planRevenueColumns,
  planRevenueExportColumns,
} from "./components/planRevenueColumns";

const DEFAULTS = {
  search: "",
  status: "", // "" | active | inactive
  type: "", // "" | pt | regular
  from: "",
  to: "",
  sort: "revenue",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

// Khớp accessorKey của các cột sắp xếp được trong planRevenueColumns.
const SORTABLE_KEYS = [
  "planName",
  "soldCount",
  "revenue",
  "revenueShare",
  "averageRevenue",
  "pendingAmount",
  "lastPaidAt",
];

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

// Ngày chưa có (gói chưa thu lần nào) xếp như cũ nhất.
const sortValue = (row, key) =>
  key === "lastPaidAt"
    ? row.lastPaidAt
      ? new Date(row.lastPaidAt).getTime()
      : 0
    : row[key];

export default function AdminPlanRevenuePage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Chỉ khoảng ngày cần hỏi server; các bộ lọc còn lại làm ngay trên trình duyệt.
  const queryParams = useMemo(
    () => ({ from: params.from || undefined, to: params.to || undefined }),
    [params.from, params.to],
  );
  const {
    data: rows = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminPlanRevenue(queryParams);

  const presets = useMemo(() => getDatePresets(), []);
  const presetValue = matchPreset(presets, params.from, params.to);

  const sortKey = SORTABLE_KEYS.includes(params.sort)
    ? params.sort
    : DEFAULTS.sort;
  const desc = params.dir !== "asc";

  const filtered = useMemo(() => {
    const q = foldVietnamese(params.search.trim());
    const list = rows.filter(
      (p) =>
        (!q || foldVietnamese(p.planName).includes(q)) &&
        (!params.status || (params.status === "active") === p.isActive) &&
        (!params.type || (params.type === "pt") === p.ptSessionCount > 0),
    );
    const dir = desc ? -1 : 1;
    return list.sort((a, b) => {
      const x = sortValue(a, sortKey);
      const y = sortValue(b, sortKey);
      const cmp = typeof x === "string" ? x.localeCompare(y, "vi") : x - y;
      return cmp * dir || a.planName.localeCompare(b.planName, "vi");
    });
  }, [rows, params.search, params.status, params.type, sortKey, desc]);

  // Số liệu trên các ô tổng hợp bám theo bộ lọc hiện tại để khớp với bảng bên dưới.
  const totals = useMemo(
    () =>
      filtered.reduce(
        (t, p) => ({
          revenue: t.revenue + p.revenue,
          sold: t.sold + p.soldCount,
          pendingAmount: t.pendingAmount + p.pendingAmount,
          pendingCount: t.pendingCount + p.pendingCount,
          refundedAmount: t.refundedAmount + p.refundedAmount,
          refundedCount: t.refundedCount + p.refundedCount,
        }),
        {
          revenue: 0,
          sold: 0,
          pendingAmount: 0,
          pendingCount: 0,
          refundedAmount: 0,
          refundedCount: 0,
        },
      ),
    [filtered],
  );

  const pageRows = filtered.slice(
    (params.page - 1) * params.pageSize,
    params.page * params.pageSize,
  );

  const sorting = [{ id: sortKey, desc }];
  const handleSortingChange = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next[0])
      setParams({ sort: next[0].id, dir: next[0].desc ? "desc" : "asc" });
  };

  const handlePreset = (value) => {
    const preset = presets.find((p) => p.value === value);
    if (preset) setParams({ from: preset.from, to: preset.to });
  };

  const hasFilters = Boolean(
    params.search || params.status || params.type || params.from || params.to,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", status: "", type: "", from: "", to: "" });
  };

  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (plan) =>
    navigate(`/admin/membership-plans/${plan.planId}`, { state: { backTo } });

  // Xuất TẤT CẢ gói đang lọc (không chỉ trang hiện tại) - dữ liệu đã có sẵn ở trình duyệt.
  const handleExport = async (type) => {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      await exportData(type, {
        columns: planRevenueExportColumns,
        rows: filtered,
        filename: `doanh-thu-goi-tap-${new Date().toISOString().slice(0, 10)}`,
        title: "Doanh thu theo gói tập",
        sheetName: "Doanh thu",
      });
      notify.success(`Đã xuất ${filtered.length} gói tập`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  const filterHint = hasFilters ? "Theo bộ lọc hiện tại" : "Toàn bộ gói tập";

  return (
    <>
      <AdminPageHeader
        title="Doanh thu gói tập"
        description="Doanh thu, lượt bán và tỷ trọng của từng gói tập theo khoảng ngày thu tiền."
        adminOnly
        actions={
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={filtered.length === 0}
          />
        }
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminStatTile
            label="Doanh thu"
            tone="success"
            value={formatCurrency(totals.revenue)}
            valueClassName="text-2xl"
            hint="Giao dịch đã thanh toán"
          />
          <AdminStatTile
            label="Lượt bán"
            tone="primary"
            value={totals.sold.toLocaleString("vi-VN")}
            hint={filterHint}
          />
          <AdminStatTile
            label="Chờ thu"
            tone="warning"
            value={formatCurrency(totals.pendingAmount)}
            valueClassName="text-2xl"
            hint={`${totals.pendingCount} giao dịch chưa thanh toán`}
          />
          <AdminStatTile
            label="Đã hoàn tiền"
            tone="error"
            value={formatCurrency(totals.refundedAmount)}
            valueClassName="text-2xl"
            hint={`${totals.refundedCount} giao dịch`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Tìm theo tên gói"
            className="min-w-64 flex-1"
          />

          <NativeSelect
            aria-label="Trạng thái bán"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng bán</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Loại gói"
            value={params.type}
            onChange={(e) => setParams({ type: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi loại gói</option>
            <option value="pt">Có PT</option>
            <option value="regular">Gói thường</option>
          </NativeSelect>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <NativeSelect
            aria-label="Khoảng thời gian"
            value={presetValue}
            onChange={(e) => handlePreset(e.target.value)}
            selectClassName="w-auto"
          >
            {presetValue === "custom" && (
              <option value="custom">Tuỳ chọn</option>
            )}
            {presets.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </NativeSelect>

          <label className="flex items-center gap-2 text-sm text-base-content/60">
            Thu tiền từ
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

          {hasFilters && (
            <Button
              size="sm"
              variant="ghost"
              fullWidth={false}
              onClick={clearFilters}
            >
              Xoá bộ lọc
            </Button>
          )}
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">
              Không tải được báo cáo doanh thu.
            </p>
            <Button
              size="sm"
              variant="ghost"
              fullWidth={false}
              onClick={() => refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={planRevenueColumns}
            data={pageRows}
            getRowId={(p) => p.planId}
            meta={{ onView: goDetail, linkState: { backTo } }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters
                ? "Không có gói phù hợp bộ lọc"
                : "Chưa có gói tập nào"
            }
            sorting={sorting}
            onSortingChange={handleSortingChange}
            page={params.page}
            pageSize={params.pageSize}
            totalCount={filtered.length}
            onPageChange={(page) => setParams({ page })}
            onPageSizeChange={(pageSize) => setParams({ pageSize })}
          />
        )}

        <p className="text-xs text-base-content/40">
          Doanh thu chỉ tính giao dịch đã thanh toán, theo số tiền thực thu lúc
          mua nên đổi giá gói về sau không làm thay đổi số liệu cũ. Ngày tính
          theo giờ Việt Nam.
        </p>
      </div>
    </>
  );
}
