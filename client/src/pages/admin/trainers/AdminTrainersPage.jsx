import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { adminTrainersApi } from "@/api/admin/trainersApi";
import AdminFilterTile from "@/components/admin/AdminFilterTile";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminTrainerSummary,
  useAdminTrainers,
  useToggleTrainerStatus,
} from "@/hooks/admin/useAdminTrainers";
import { useTableParams } from "@/hooks/useTableParams";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { notify } from "@/utils/toast";

import {
  trainerColumns,
  trainerExportColumns,
} from "./components/trainerColumns";

const DEFAULTS = {
  search: "",
  accountStatus: "", // "" | active | locked
  availability: "", // "" | set | none
  sort: "createdAt",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

// Khớp các key sort mà AdminTrainerService.GetAllAsync hiểu.
const SORT_PRESETS = [
  { value: "createdAt:desc", label: "Mới thêm nhất" },
  { value: "createdAt:asc", label: "Thêm lâu nhất" },
  { value: "fullName:asc", label: "Tên A → Z" },
  { value: "fullName:desc", label: "Tên Z → A" },
  { value: "upcoming:desc", label: "Nhiều buổi sắp tới nhất" },
  { value: "updatedAt:desc", label: "Cập nhật gần nhất" },
];

export default function AdminTrainersPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { toggle: handleToggleLock } = useToggleTrainerStatus();

  // Đổi bất kỳ bộ lọc/trang nào thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const change = (patch) => {
    setRowSelection({});
    setParams(patch);
  };

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      accountStatus: params.accountStatus || undefined,
      availability: params.availability || undefined,
      sort: params.sort,
      dir: params.dir,
      page: params.page,
      pageSize: params.pageSize,
    }),
    [params],
  );

  const { data, isLoading, isFetching, isError, refetch } =
    useAdminTrainers(queryParams);
  const { data: summary } = useAdminTrainerSummary();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const selectedCount = Object.keys(rowSelection).length;

  const sorting = params.sort
    ? [{ id: params.sort, desc: params.dir === "desc" }]
    : [];
  const handleSortingChange = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next[0])
      change({ sort: next[0].id, dir: next[0].desc ? "desc" : "asc" });
  };

  const hasFilters = Boolean(
    params.search || params.accountStatus || params.availability,
  );

  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    change({ search: "", accountStatus: "", availability: "" });
  };

  // Ô thống kê: chọn lại đúng ô đang chọn thì bỏ lọc.
  const applyTile = (patch) => {
    const same =
      !params.search &&
      Object.entries({ accountStatus: "", availability: "", ...patch }).every(
        ([k, v]) => params[k] === v,
      );
    if (same) return clearFilters();
    setSearchKey((k) => k + 1);
    change({ search: "", accountStatus: "", availability: "", ...patch });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang con về đúng chỗ.
  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (trainer) =>
    navigate(`/admin/trainers/${trainer.id}`, { state: { backTo } });
  const goEdit = (trainer) =>
    navigate(`/admin/trainers/${trainer.id}/edit`, { state: { backTo } });

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? items.filter((t) => rowSelection[t.id])
        : await fetchAllPages(({ page, pageSize }) =>
            adminTrainersApi.list({ ...queryParams, page, pageSize }),
          );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: trainerExportColumns,
        rows,
        filename: `huan-luyen-vien-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách huấn luyện viên",
        sheetName: "Huấn luyện viên",
      });
      notify.success(`Đã xuất ${rows.length} huấn luyện viên`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Huấn luyện viên"
        description="Tài khoản PT, chuyên môn, giờ rảnh và lịch dạy sắp tới. Khoá PT sẽ huỷ các buổi chưa diễn ra."
        adminOnly
        actions={
          <Button
            size="sm"
            fullWidth={false}
            to="/admin/trainers/new"
            state={{ backTo }}
            leftIcon={<Plus size={16} />}
          >
            Thêm huấn luyện viên
          </Button>
        }
      />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <AdminFilterTile
            label="Tổng huấn luyện viên"
            value={summary?.total ?? "—"}
            tone="primary"
            selected={!hasFilters}
            onClick={clearFilters}
          />
          <AdminFilterTile
            label="Đang hoạt động"
            value={summary?.active ?? "—"}
            tone="success"
            selected={
              params.accountStatus === "active" && !params.availability
            }
            onClick={() => applyTile({ accountStatus: "active" })}
          />
          <AdminFilterTile
            label="Chưa có giờ rảnh"
            value={summary?.noAvailability ?? "—"}
            hint="Đang hoạt động, hội viên chưa đặt lịch được"
            tone="warning"
            selected={params.availability === "none"}
            onClick={() =>
              applyTile({ accountStatus: "active", availability: "none" })
            }
          />
          <AdminFilterTile
            label="Bị khoá"
            value={summary?.locked ?? "—"}
            tone="error"
            selected={params.accountStatus === "locked"}
            onClick={() => applyTile({ accountStatus: "locked" })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => change({ search })}
            placeholder="Tìm theo tên, email, số điện thoại, chuyên môn"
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
            aria-label="Trạng thái tài khoản"
            value={params.accountStatus}
            onChange={(e) => change({ accountStatus: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi tài khoản</option>
            <option value="active">Hoạt động</option>
            <option value="locked">Bị khoá</option>
          </NativeSelect>

          <NativeSelect
            aria-label="Giờ rảnh"
            value={params.availability}
            onChange={(e) => change({ availability: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi giờ rảnh</option>
            <option value="set">Đã đặt giờ rảnh</option>
            <option value="none">Chưa có giờ rảnh</option>
          </NativeSelect>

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
            {/* Sort theo cột khác bằng cách bấm tiêu đề cột, preset sẽ hiện "Theo cột đã chọn" */}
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

        {selectedCount > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-primary/10 px-4 py-2 text-sm">
            <span>Đã chọn {selectedCount} huấn luyện viên</span>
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
            <p className="text-sm text-error">
              Không tải được danh sách huấn luyện viên.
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
            columns={trainerColumns}
            data={items}
            getRowId={(t) => t.id}
            meta={{
              onView: goDetail,
              onEdit: goEdit,
              onToggleLock: handleToggleLock,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters
                ? "Không có huấn luyện viên phù hợp bộ lọc"
                : "Chưa có huấn luyện viên nào"
            }
            selectable
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            sorting={sorting}
            onSortingChange={handleSortingChange}
            page={params.page}
            pageSize={params.pageSize}
            totalCount={totalCount}
            onPageChange={(page) => {
              setRowSelection({});
              setParams({ page });
            }}
            onPageSizeChange={(pageSize) => change({ pageSize })}
          />
        )}
      </div>
    </>
  );
}
