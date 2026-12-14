import { Plus, Tags } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { adminProductsApi } from "@/api/admin/productsApi";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import AdminStatTile from "@/components/admin/AdminStatTile";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminProductCategories,
  useAdminProductSummary,
  useAdminProducts,
  useSetProductStatus,
} from "@/hooks/admin/useAdminProducts";
import { useConfirm } from "@/hooks/useConfirm";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { notify } from "@/utils/toast";

import { productColumns, productExportColumns } from "./components/productColumns";

const DEFAULTS = {
  search: "",
  category: "", // id danh mục
  status: "", // "" | active | hidden
  stock: "", // "" | in | low | out
  sort: "newest",
  page: 1,
  pageSize: 10,
};

// Khớp các giá trị sort mà ProductService.GetAllAsync hiểu.
const SORT_OPTIONS = [
  { value: "newest", label: "Mới thêm nhất" },
  { value: "oldest", label: "Cũ nhất" },
  { value: "name_asc", label: "Tên A → Z" },
  { value: "name_desc", label: "Tên Z → A" },
  { value: "price_asc", label: "Giá thấp → cao" },
  { value: "price_desc", label: "Giá cao → thấp" },
  { value: "stock_asc", label: "Tồn kho ít nhất" },
  { value: "stock_desc", label: "Tồn kho nhiều nhất" },
  { value: "popular", label: "Bán chạy nhất" },
];

const STATUS_TO_ACTIVE = { active: true, hidden: false };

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

export default function AdminProductsPage() {
  const [params, setParamsRaw] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [exporting, setExporting] = useState(false);
  // Đổi bộ lọc/trang thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const setParams = (patch) => {
    setRowSelection({});
    setParamsRaw(patch);
  };
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      categoryId: params.category || undefined,
      isActive: STATUS_TO_ACTIVE[params.status],
      stockStatus: params.stock || undefined,
      sort: params.sort,
      page: params.page,
      pageSize: params.pageSize,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminProducts(queryParams);
  const { data: summary } = useAdminProductSummary();
  const { data: categories = [] } = useAdminProductCategories();
  const setStatus = useSetProductStatus();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;

  const selectedCount = Object.keys(rowSelection).length;

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? items.filter((p) => rowSelection[p.id])
        : await fetchAllPages(({ page, pageSize }) =>
            adminProductsApi.list({ ...queryParams, page, pageSize }),
          );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: productExportColumns,
        rows,
        filename: `san-pham-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách sản phẩm",
        sheetName: "Sản phẩm",
      });
      notify.success(`Đã xuất ${rows.length} sản phẩm`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  const hasFilters = Boolean(
    params.search || params.category || params.status || params.stock,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", category: "", status: "", stock: "" });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang con về đúng chỗ.
  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (product) =>
    navigate(`/admin/products/${product.id}`, { state: { backTo } });
  const goEdit = (product) =>
    navigate(`/admin/products/${product.id}/edit`, { state: { backTo } });

  const handleToggleStatus = async (product) => {
    const next = !product.isActive;
    const ok = await confirm({
      title: next ? "Mở bán lại sản phẩm?" : "Ẩn sản phẩm?",
      description: next
        ? `"${product.name}" sẽ hiện lại ở cửa hàng và khách có thể đặt mua.`
        : `"${product.name}" sẽ ẩn khỏi cửa hàng. Giỏ hàng chưa thanh toán và đơn cũ vẫn giữ nguyên.`,
      confirmText: next ? "Mở bán lại" : "Ẩn sản phẩm",
      variant: next ? "primary" : "warning",
    });
    if (ok) setStatus.mutate({ id: product.id, isActive: next });
  };

  // Ô thống kê: chọn lại đúng ô đang chọn thì bỏ lọc.
  const applyTile = (patch) => {
    const same = Object.entries(patch).every(([k, v]) => params[k] === v);
    setSearchKey((k) => k + 1);
    setParams(
      same
        ? { status: "", stock: "" }
        : { search: "", category: "", status: "", stock: "", ...patch },
    );
  };

  const noFilter = !hasFilters;

  return (
    <>
      <AdminPageHeader
        title="Sản phẩm"
        description="Sản phẩm bán tại phòng tập: giá, tồn kho, ảnh và trạng thái hiển thị."
        actions={
          <>
            <Button
              size="sm"
              variant="outline"
              fullWidth={false}
              to="/admin/product-categories"
              leftIcon={<Tags size={16} />}
            >
              Danh mục
            </Button>
            <Button
              size="sm"
              fullWidth={false}
              to="/admin/products/new"
              state={{ backTo }}
              leftIcon={<Plus size={16} />}
            >
              Thêm sản phẩm
            </Button>
          </>
        }
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <FilterTile
            label="Tổng sản phẩm"
            value={summary?.total ?? "—"}
            tone="primary"
            selected={noFilter}
            onClick={clearFilters}
          />
          <FilterTile
            label="Đang bán"
            value={summary?.active ?? "—"}
            tone="success"
            selected={params.status === "active" && !params.stock}
            onClick={() => applyTile({ status: "active", stock: "" })}
          />
          <FilterTile
            label="Sắp hết hàng"
            value={summary?.lowStock ?? "—"}
            hint="Đang bán, tồn kho thấp"
            tone="warning"
            selected={params.stock === "low"}
            onClick={() => applyTile({ status: "active", stock: "low" })}
          />
          <FilterTile
            label="Hết hàng"
            value={summary?.outOfStock ?? "—"}
            hint="Đang bán, tồn kho bằng 0"
            tone="error"
            selected={params.stock === "out"}
            onClick={() => applyTile({ status: "active", stock: "out" })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Tìm theo tên sản phẩm"
            className="min-w-64 flex-1"
          />
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={totalCount === 0}
            selectedCount={selectedCount}
          />

          <NativeSelect
            aria-label="Danh mục"
            value={params.category}
            onChange={(e) => setParams({ category: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.isActive ? "" : " (đã ẩn)"}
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
            <option value="hidden">Đã ẩn</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Tồn kho"
            value={params.stock}
            onChange={(e) => setParams({ stock: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi mức tồn kho</option>
            <option value="in">Còn hàng</option>
            <option value="low">Sắp hết</option>
            <option value="out">Hết hàng</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Sắp xếp"
            value={params.sort}
            onChange={(e) => setParams({ sort: e.target.value })}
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
            <span>Đã chọn {selectedCount} sản phẩm</span>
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
            <p className="text-sm text-error">Không tải được danh sách sản phẩm.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={productColumns}
            data={items}
            getRowId={(p) => p.id}
            meta={{
              onView: goDetail,
              onEdit: goEdit,
              onToggleStatus: handleToggleStatus,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            selectable
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            emptyText={
              hasFilters ? "Không có sản phẩm phù hợp bộ lọc" : "Chưa có sản phẩm nào"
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
