import { TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminStatTile from "@/components/admin/AdminStatTile";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import { useAdminProductRevenue } from "@/hooks/admin/useAdminProductRevenue";
import { useTableParams } from "@/hooks/useTableParams";
import { exportData } from "@/utils/exportData";
import { formatCurrency } from "@/utils/formatCurrency";
import { foldVietnamese } from "@/utils/searchText";
import { notify } from "@/utils/toast";

import CategoryRevenueCard from "./components/CategoryRevenueCard";
import {
  productRevenueColumns,
  productRevenueExportColumns,
} from "./components/productRevenueColumns";
import RevenueChart from "./components/RevenueChart";
import RevenueRangeFilter from "./components/RevenueRangeFilter";

const DEFAULTS = {
  search: "",
  category: "", // "" | categoryId
  status: "", // "" | active | inactive
  from: "",
  to: "",
  sort: "revenue",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

// Khớp accessorKey của các cột sắp xếp được trong productRevenueColumns.
const SORTABLE_KEYS = [
  "productName",
  "unitsSold",
  "revenue",
  "revenueShare",
  "pendingAmount",
  "stockQuantity",
  "lastSoldAt",
];

// Ngày chưa có (sản phẩm chưa bán lần nào) xếp như cũ nhất.
const sortValue = (row, key) =>
  key === "lastSoldAt"
    ? row.lastSoldAt
      ? new Date(row.lastSoldAt).getTime()
      : 0
    : row[key];

const EMPTY_SUMMARY = {
  revenue: 0,
  unitsSold: 0,
  orderCount: 0,
  averageOrderValue: 0,
  pendingAmount: 0,
  pendingOrders: 0,
  returnedAmount: 0,
  returnedOrders: 0,
};

export default function AdminProductRevenuePage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Chỉ khoảng ngày cần hỏi server; tìm kiếm, danh mục, trạng thái làm ngay trên trình duyệt.
  const queryParams = useMemo(
    () => ({ from: params.from || undefined, to: params.to || undefined }),
    [params.from, params.to],
  );
  const { data, isLoading, isFetching, isError, refetch } =
    useAdminProductRevenue(queryParams);

  const rows = useMemo(() => data?.products ?? [], [data]);
  const summary = data?.summary ?? EMPTY_SUMMARY;

  const categoryOptions = useMemo(() => {
    const map = new Map();
    rows.forEach((p) => map.set(p.categoryId, p.categoryName));
    return [...map.entries()]
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [rows]);

  const sortKey = SORTABLE_KEYS.includes(params.sort)
    ? params.sort
    : DEFAULTS.sort;
  const desc = params.dir !== "asc";

  const filtered = useMemo(() => {
    const q = foldVietnamese(params.search.trim());
    const list = rows.filter(
      (p) =>
        (!q ||
          foldVietnamese(p.productName).includes(q) ||
          foldVietnamese(p.categoryName).includes(q)) &&
        (!params.category || p.categoryId === params.category) &&
        (!params.status || (params.status === "active") === p.isActive),
    );
    const dir = desc ? -1 : 1;
    return list.sort((a, b) => {
      const x = sortValue(a, sortKey);
      const y = sortValue(b, sortKey);
      const cmp = typeof x === "string" ? x.localeCompare(y, "vi") : x - y;
      return cmp * dir || a.productName.localeCompare(b.productName, "vi");
    });
  }, [rows, params.search, params.category, params.status, sortKey, desc]);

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

  const hasTableFilters = Boolean(
    params.search || params.category || params.status,
  );
  const hasFilters = hasTableFilters || Boolean(params.from || params.to);
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", category: "", status: "", from: "", to: "" });
  };

  // Trang chi tiết giữ nguyên khoảng ngày đang xem và biết đường quay lại đúng bộ lọc.
  const rangeSearch = useMemo(() => {
    const sp = new URLSearchParams();
    if (params.from) sp.set("from", params.from);
    if (params.to) sp.set("to", params.to);
    const s = sp.toString();
    return s ? `?${s}` : "";
  }, [params.from, params.to]);
  const backTo = `${location.pathname}${location.search}`;
  const linkTo = (p) => `/admin/product-revenue/${p.productId}${rangeSearch}`;
  const goDetail = (p) => navigate(linkTo(p), { state: { backTo } });

  // Xuất TẤT CẢ sản phẩm đang lọc (không chỉ trang hiện tại) - dữ liệu đã có sẵn ở trình duyệt.
  const handleExport = async (type) => {
    if (filtered.length === 0) return;
    setExporting(true);
    try {
      await exportData(type, {
        columns: productRevenueExportColumns,
        rows: filtered,
        filename: `doanh-thu-san-pham-${new Date().toISOString().slice(0, 10)}`,
        title: "Doanh thu theo sản phẩm",
        sheetName: "Doanh thu",
      });
      notify.success(`Đã xuất ${filtered.length} sản phẩm`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  const series = data?.series;
  const granularityLabel = series?.granularity === "month" ? "tháng" : "ngày";

  return (
    <>
      <AdminPageHeader
        title="Doanh thu sản phẩm"
        description="Doanh thu, số lượng bán và tỷ trọng của từng sản phẩm trong cửa hàng theo khoảng ngày thu tiền."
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
        <RevenueRangeFilter
          from={params.from}
          to={params.to}
          onChange={setParams}
        />

        {isError && !data ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">
              Không tải được báo cáo doanh thu sản phẩm.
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
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <AdminStatTile
                className="col-span-2 lg:col-span-1"
                label="Doanh thu"
                tone="success"
                value={isLoading ? "—" : formatCurrency(summary.revenue)}
                valueClassName="text-2xl"
                hint="Đơn đã thanh toán, mọi sản phẩm"
              />
              <AdminStatTile
                label="Đã bán"
                tone="primary"
                value={
                  isLoading ? "—" : summary.unitsSold.toLocaleString("vi-VN")
                }
                hint={`${summary.orderCount.toLocaleString("vi-VN")} đơn hàng`}
              />
              <AdminStatTile
                label="Giá trị đơn TB"
                tone="info"
                value={
                  isLoading ? "—" : formatCurrency(summary.averageOrderValue)
                }
                valueClassName="text-2xl"
                hint="Phần sản phẩm trong mỗi đơn"
              />
              <AdminStatTile
                label="Chờ thu"
                tone="warning"
                value={isLoading ? "—" : formatCurrency(summary.pendingAmount)}
                valueClassName="text-2xl"
                hint={`${summary.pendingOrders} đơn chưa thanh toán`}
              />
              <AdminStatTile
                label="Hoàn / huỷ"
                tone="error"
                value={isLoading ? "—" : formatCurrency(summary.returnedAmount)}
                valueClassName="text-2xl"
                hint={`${summary.returnedOrders} đơn đã thu rồi huỷ/hoàn`}
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <AdminCard
                title={`Doanh thu theo ${granularityLabel}`}
                icon={TrendingUp}
              >
                {isLoading || !series ? (
                  <div className="h-72 animate-pulse rounded-box bg-base-300" />
                ) : (
                  <RevenueChart series={series} />
                )}
              </AdminCard>
              <CategoryRevenueCard categories={data?.categories ?? []} />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <SearchInput
                key={searchKey}
                value={params.search}
                onSearch={(search) => setParams({ search })}
                placeholder="Tìm theo tên sản phẩm hoặc danh mục"
                className="min-w-64 flex-1"
              />

              <NativeSelect
                aria-label="Danh mục"
                value={params.category}
                onChange={(e) => setParams({ category: e.target.value })}
                selectClassName="w-auto"
              >
                <option value="">Mọi danh mục</option>
                {categoryOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>

              <NativeSelect
                aria-label="Trạng thái bán"
                value={params.status}
                onChange={(e) => setParams({ status: e.target.value })}
                selectClassName="w-auto"
              >
                <option value="">Mọi trạng thái</option>
                <option value="active">Đang bán</option>
                <option value="inactive">Đã ẩn</option>
              </NativeSelect>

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

            <DataTable
              columns={productRevenueColumns}
              data={pageRows}
              getRowId={(p) => p.productId}
              meta={{ onView: goDetail, linkTo, linkState: { backTo } }}
              loading={isLoading}
              fetching={isFetching}
              emptyText={
                hasTableFilters
                  ? "Không có sản phẩm phù hợp bộ lọc"
                  : "Chưa có sản phẩm nào"
              }
              sorting={sorting}
              onSortingChange={handleSortingChange}
              page={params.page}
              pageSize={params.pageSize}
              totalCount={filtered.length}
              onPageChange={(page) => setParams({ page })}
              onPageSizeChange={(pageSize) => setParams({ pageSize })}
            />

            <p className="text-xs text-base-content/40">
              Doanh thu chỉ tính đơn đã thanh toán và chưa huỷ, theo giá lúc bán
              nên đổi giá sản phẩm về sau không làm thay đổi số liệu cũ. “Chờ
              thu” là đơn chưa thanh toán (COD chờ xác nhận, PayPal chưa hoàn
              tất); “Hoàn / huỷ” là đơn đã thu tiền nhưng sau đó bị huỷ hoặc
              hoàn tiền nên không tính vào doanh thu. Các ô tổng hợp và biểu đồ
              tính trên mọi sản phẩm, không bị ảnh hưởng bởi bộ lọc của bảng.
              Ngày tính theo giờ Việt Nam.
            </p>
          </>
        )}
      </div>
    </>
  );
}
