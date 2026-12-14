import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminProductCategories,
  useUpdateProductCategory,
} from "@/hooks/admin/useAdminProducts";
import { useConfirm } from "@/hooks/useConfirm";
import { useTableParams } from "@/hooks/useTableParams";
import { exportData } from "@/utils/exportData";
import { foldVietnamese } from "@/utils/searchText";
import { notify } from "@/utils/toast";

import {
  categoryColumns,
  categoryExportColumns,
} from "./components/categoryColumns";

const DEFAULTS = {
  search: "",
  status: "", // "" | active | hidden
  sort: "name",
  dir: "asc",
  page: 1,
  pageSize: 10,
};

// Khớp accessorKey của các cột sắp xếp được trong categoryColumns.
const SORTABLE_KEYS = ["name", "productCount", "createdAt"];

export default function AdminProductCategoriesPage() {
  const [params, setParamsRaw] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();

  // Đổi bộ lọc/sort/trang thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const setParams = (patch) => {
    setRowSelection({});
    setParamsRaw(patch);
  };

  const {
    data: categories = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminProductCategories();
  const update = useUpdateProductCategory();

  const sortKey = SORTABLE_KEYS.includes(params.sort) ? params.sort : DEFAULTS.sort;
  const desc = params.dir === "desc";

  // Danh mục ít nên lọc, sắp xếp và phân trang ngay trên trình duyệt.
  const filtered = useMemo(() => {
    const q = foldVietnamese(params.search.trim());
    const list = categories.filter(
      (c) =>
        (!q || foldVietnamese(c.name).includes(q)) &&
        (!params.status || (params.status === "active") === c.isActive),
    );
    const dir = desc ? -1 : 1;
    return list.sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      const cmp = typeof x === "string" ? x.localeCompare(y, "vi") : x - y;
      return cmp * dir || a.name.localeCompare(b.name, "vi");
    });
  }, [categories, params.search, params.status, sortKey, desc]);

  const pageRows = filtered.slice(
    (params.page - 1) * params.pageSize,
    params.page * params.pageSize,
  );
  const selectedCount = Object.keys(rowSelection).length;

  const sorting = [{ id: sortKey, desc }];
  const handleSortingChange = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next[0]) setParams({ sort: next[0].id, dir: next[0].desc ? "desc" : "asc" });
  };

  const hasFilters = Boolean(params.search || params.status);
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", status: "" });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang con về đúng chỗ.
  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (c) =>
    navigate(`/admin/product-categories/${c.id}`, { state: { backTo } });
  const goEdit = (c) =>
    navigate(`/admin/product-categories/${c.id}/edit`, { state: { backTo } });

  const handleToggleStatus = async (category) => {
    const next = !category.isActive;
    const ok = await confirm({
      title: next ? "Mở lại danh mục?" : "Ẩn danh mục?",
      description: next
        ? `Danh mục "${category.name}" sẽ hiện lại ở bộ lọc cửa hàng.`
        : `Danh mục "${category.name}" sẽ ẩn khỏi bộ lọc cửa hàng. Chỉ ẩn được khi không còn sản phẩm đang bán thuộc danh mục này.`,
      confirmText: next ? "Mở lại" : "Ẩn danh mục",
      variant: next ? "primary" : "warning",
    });
    if (ok)
      update.mutate({ id: category.id, payload: { name: category.name, isActive: next } });
  };

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? filtered.filter((c) => rowSelection[c.id])
        : filtered;
      if (rows.length === 0) return;

      await exportData(type, {
        columns: categoryExportColumns,
        rows,
        filename: `danh-muc-san-pham-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh mục sản phẩm",
        sheetName: "Danh mục",
      });
      notify.success(`Đã xuất ${rows.length} danh mục`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Danh mục sản phẩm"
        description="Nhóm sản phẩm hiện ở bộ lọc cửa hàng. Danh mục đã ẩn vẫn giữ nguyên các sản phẩm cũ."
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => setParams({ search })}
            placeholder="Tìm theo tên danh mục"
            className="min-w-64 flex-1"
          />
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={filtered.length === 0}
            selectedCount={selectedCount}
          />
          <Button
            size="sm"
            fullWidth={false}
            to="/admin/product-categories/new"
            state={{ backTo }}
            leftIcon={<Plus size={16} />}
          >
            Thêm danh mục
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <NativeSelect
            aria-label="Trạng thái"
            value={params.status}
            onChange={(e) => setParams({ status: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi trạng thái</option>
            <option value="active">Đang hiển thị</option>
            <option value="hidden">Đã ẩn</option>
          </NativeSelect>

          {hasFilters && (
            <Button size="sm" variant="ghost" fullWidth={false} onClick={clearFilters}>
              Xoá bộ lọc
            </Button>
          )}
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-primary/10 px-4 py-2 text-sm">
            <span>Đã chọn {selectedCount} danh mục</span>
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
            <p className="text-sm text-error">Không tải được danh sách danh mục.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={categoryColumns}
            data={pageRows}
            getRowId={(c) => c.id}
            meta={{
              onView: goDetail,
              onEdit: goEdit,
              onToggleStatus: handleToggleStatus,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters ? "Không có danh mục phù hợp bộ lọc" : "Chưa có danh mục nào"
            }
            selectable
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            sorting={sorting}
            onSortingChange={handleSortingChange}
            page={params.page}
            pageSize={params.pageSize}
            totalCount={filtered.length}
            onPageChange={(page) => setParams({ page })}
            onPageSizeChange={(pageSize) => setParams({ pageSize })}
          />
        )}
      </div>
    </>
  );
}
