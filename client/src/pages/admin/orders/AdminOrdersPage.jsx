import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { adminOrdersApi } from "@/api/admin/ordersApi";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminStatTile from "@/components/admin/AdminStatTile";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminOrderSummary,
  useAdminOrders,
} from "@/hooks/admin/useAdminOrders";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { formatCurrency } from "@/utils/formatCurrency";
import { ORDER_STATUS } from "@/utils/orderStatus";
import { notify } from "@/utils/toast";

import { orderColumns, orderExportColumns } from "./components/orderColumns";
import { useOrderActions } from "./useOrderActions";

const DEFAULTS = {
  search: "",
  status: "", // "" | Pending | Confirmed | Ready | Completed | Cancelled
  payment: "", // "" | awaiting | paid
  fulfillment: "", // "" | Pickup | Delivery
  from: "",
  to: "",
  sort: "newest",
  page: 1,
  pageSize: 10,
};

// Khớp các giá trị sort mà OrderService.QueryOrdersAsync hiểu.
const SORT_OPTIONS = [
  { value: "newest", label: "Mới đặt nhất" },
  { value: "oldest", label: "Cũ nhất" },
  { value: "amount_desc", label: "Tổng tiền cao → thấp" },
  { value: "amount_asc", label: "Tổng tiền thấp → cao" },
];

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

// Ô thống kê bấm được: áp luôn bộ lọc tương ứng xuống bảng.
function FilterTile({ selected, onClick, ...tile }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "cursor-pointer rounded-box text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-primary/40",
        selected && "ring-2 ring-primary/60",
      )}
    >
      <AdminStatTile {...tile} className="h-full" />
    </button>
  );
}

export default function AdminOrdersPage() {
  const [params, setParamsRaw] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [exporting, setExporting] = useState(false);
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const navigate = useNavigate();
  const location = useLocation();
  const actions = useOrderActions();

  // Đổi bộ lọc/trang thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const setParams = (patch) => {
    setRowSelection({});
    setParamsRaw(patch);
  };

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      status: params.status || undefined,
      payment: params.payment || undefined,
      fulfillment: params.fulfillment || undefined,
      from: params.from || undefined,
      to: params.to || undefined,
      sort: params.sort,
      page: params.page,
      pageSize: params.pageSize,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminOrders(queryParams);
  const { data: summary } = useAdminOrderSummary();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const selectedCount = Object.keys(rowSelection).length;

  const hasFilters = Boolean(
    params.search ||
      params.status ||
      params.payment ||
      params.fulfillment ||
      params.from ||
      params.to,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", status: "", payment: "", fulfillment: "", from: "", to: "" });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang chi tiết về đúng chỗ.
  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (order) =>
    navigate(`/admin/orders/${order.id}`, { state: { backTo } });

  // Ô thống kê: chọn lại đúng ô đang chọn thì bỏ lọc.
  const applyTile = (patch) => {
    const same = Object.entries(patch).every(([k, v]) => params[k] === v);
    setSearchKey((k) => k + 1);
    setParams(
      same
        ? { status: "", payment: "" }
        : { search: "", status: "", payment: "", fulfillment: "", from: "", to: "", ...patch },
    );
  };

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? items.filter((o) => rowSelection[o.id])
        : await fetchAllPages(({ page, pageSize }) =>
            adminOrdersApi.list({ ...queryParams, page, pageSize }),
          );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: orderExportColumns,
        rows,
        filename: `don-hang-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách đơn hàng",
        sheetName: "Đơn hàng",
      });
      notify.success(`Đã xuất ${rows.length} đơn hàng`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Đơn hàng"
        description="Đơn hàng của hội viên: xác nhận, chuẩn bị, thu tiền COD và hoàn tất."
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <FilterTile
            label="Chờ xác nhận"
            value={summary?.pending ?? "—"}
            hint="Đơn mới cần xử lý"
            tone="warning"
            selected={params.status === "Pending" && !params.payment}
            onClick={() => applyTile({ status: "Pending" })}
          />
          <FilterTile
            label="Đã xác nhận"
            value={summary?.confirmed ?? "—"}
            hint="Đang chuẩn bị hàng"
            tone="info"
            selected={params.status === "Confirmed" && !params.payment}
            onClick={() => applyTile({ status: "Confirmed" })}
          />
          <FilterTile
            label="Sẵn sàng"
            value={summary?.ready ?? "—"}
            hint="Chờ khách nhận"
            tone="primary"
            selected={params.status === "Ready" && !params.payment}
            onClick={() => applyTile({ status: "Ready" })}
          />
          <FilterTile
            label="Chờ thu tiền"
            value={summary?.awaitingPaymentCount ?? "—"}
            hint={
              summary ? `${formatCurrency(summary.awaitingPaymentAmount)} chưa thu` : undefined
            }
            tone="error"
            selected={params.payment === "awaiting" && !params.status}
            onClick={() => applyTile({ payment: "awaiting" })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Tìm theo mã đơn, người nhận, số điện thoại, hội viên"
            className="min-w-64 flex-1"
          />
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={totalCount === 0}
            selectedCount={selectedCount}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <NativeSelect
            aria-label="Trạng thái đơn"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi trạng thái</option>
            {Object.entries(ORDER_STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>

          <NativeSelect
            aria-label="Thanh toán"
            value={params.payment}
            onChange={(e) => setParams({ payment: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi thanh toán</option>
            <option value="awaiting">Chờ thu tiền</option>
            <option value="paid">Đã thanh toán</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Hình thức nhận"
            value={params.fulfillment}
            onChange={(e) => setParams({ fulfillment: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi hình thức nhận</option>
            <option value="Pickup">Nhận tại quầy</option>
            <option value="Delivery">Giao tận nơi</option>
          </NativeSelect>

          <label className="flex items-center gap-2 text-sm text-base-content/60">
            Đặt từ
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
            aria-label="Sắp xếp"
            value={params.sort}
            onChange={(e) => setParams({ sort: e.target.value })}
            className="ml-auto"
            selectClassName="w-auto"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>

          {hasFilters && (
            <Button size="sm" variant="ghost" fullWidth={false} onClick={clearFilters}>
              Xoá bộ lọc
            </Button>
          )}
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-primary/10 px-4 py-2 text-sm">
            <span>Đã chọn {selectedCount} đơn hàng</span>
            <button
              type="button"
              className="cursor-pointer text-primary hover:underline"
              onClick={() => setRowSelection({})}
            >
              Bỏ chọn
            </button>
          </div>
        )}

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">Không tải được danh sách đơn hàng.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={orderColumns}
            data={items}
            getRowId={(o) => o.id}
            meta={{
              onView: goDetail,
              onAdvance: actions.advance,
              busy: actions.pending,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={hasFilters ? "Không có đơn hàng phù hợp bộ lọc" : "Chưa có đơn hàng nào"}
            selectable
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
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
