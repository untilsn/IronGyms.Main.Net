import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { adminMembershipsApi } from "@/api/admin/membershipsApi";
import AdminFilterTile from "@/components/admin/AdminFilterTile";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminMembershipSummary,
  useAdminMemberships,
  useMembershipPlanOptions,
} from "@/hooks/admin/useAdminMemberships";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { notify } from "@/utils/toast";

import {
  membershipColumns,
  membershipExportColumns,
} from "./components/membershipColumns";
import { useMembershipActions } from "./useMembershipActions";

const DEFAULTS = {
  search: "",
  status: "", // "" | pending | active | upcoming | expired | cancelled
  planId: "",
  method: "", // "" | Cod | PayPal
  from: "",
  to: "",
  sort: "createdAt",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

const SORT_PRESETS = [
  { value: "createdAt:desc", label: "Mới đăng ký nhất" },
  { value: "createdAt:asc", label: "Đăng ký lâu nhất" },
  { value: "endDate:asc", label: "Sắp hết hạn trước" },
  { value: "endDate:desc", label: "Hết hạn muộn nhất" },
  { value: "price:desc", label: "Giá cao → thấp" },
  { value: "memberName:asc", label: "Tên hội viên A → Z" },
];

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

export default function AdminMembershipsPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [exporting, setExporting] = useState(false);
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const navigate = useNavigate();
  const location = useLocation();
  const { canConfirmCod, askCod, confirming } = useMembershipActions();

  // Đổi bộ lọc/trang thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const change = (patch) => {
    setRowSelection({});
    setParams(patch);
  };

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      status: params.status || undefined,
      planId: params.planId || undefined,
      method: params.method || undefined,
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
    useAdminMemberships(queryParams);
  const { data: summary } = useAdminMembershipSummary();
  const { data: planOptions = [] } = useMembershipPlanOptions();

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const selectedCount = Object.keys(rowSelection).length;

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
      params.planId ||
      params.method ||
      params.from ||
      params.to,
  );
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    change({ search: "", status: "", planId: "", method: "", from: "", to: "" });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang chi tiết về đúng chỗ.
  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (m) =>
    navigate(`/admin/memberships/${m.id}`, { state: { backTo } });

  // Chọn lại đúng ô đang chọn thì bỏ lọc trạng thái.
  const applyTile = (status) =>
    change({ status: params.status === status ? "" : status });

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? items.filter((m) => rowSelection[m.id])
        : await fetchAllPages(({ page, pageSize }) =>
            adminMembershipsApi.list({ ...queryParams, page, pageSize }),
          );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: membershipExportColumns,
        rows,
        filename: `dang-ky-goi-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách đăng ký gói tập",
        sheetName: "Đăng ký gói",
      });
      notify.success(`Đã xuất ${rows.length} lượt đăng ký`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  const tiles = [
    {
      status: "active",
      label: "Đang hoạt động",
      tone: "success",
      value: summary?.active,
      hint: summary ? `${summary.expiringSoon} sắp hết hạn (≤ 7 ngày)` : undefined,
    },
    {
      status: "pending",
      label: "Chờ thanh toán",
      tone: "warning",
      value: summary?.pending,
      hint: "Cần thu tiền hoặc chờ PayPal",
    },
    {
      status: "upcoming",
      label: "Chờ bắt đầu",
      tone: "info",
      value: summary?.upcoming,
      hint: "Đã trả tiền, xếp sau gói hiện tại",
    },
    {
      status: "expired",
      label: "Đã hết hạn",
      tone: "error",
      value: summary?.expired,
    },
    {
      status: "cancelled",
      label: "Đã huỷ",
      tone: "primary",
      value: summary?.cancelled,
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="Đăng ký gói"
        description="Các gói tập hội viên đã đăng ký, thời hạn, buổi PT và trạng thái thanh toán."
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
            placeholder="Tìm theo tên, email, số điện thoại hội viên"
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
            aria-label="Gói tập"
            value={params.planId}
            onChange={(e) => change({ planId: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi gói tập</option>
            {planOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </NativeSelect>

          <NativeSelect
            aria-label="Phương thức thanh toán"
            value={params.method}
            onChange={(e) => change({ method: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi phương thức</option>
            <option value="Cod">Tiền mặt (COD)</option>
            <option value="PayPal">PayPal</option>
          </NativeSelect>

          <label className="flex items-center gap-2 text-sm text-base-content/60">
            Đăng ký từ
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

        {selectedCount > 0 && (
          <div className="flex items-center gap-3 rounded-lg bg-primary/10 px-4 py-2 text-sm">
            <span>Đã chọn {selectedCount} lượt đăng ký</span>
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
            <p className="text-sm text-error">Không tải được danh sách đăng ký gói.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={membershipColumns}
            data={items}
            getRowId={(m) => m.id}
            meta={{
              onView: goDetail,
              onConfirmCod: askCod,
              canConfirmCod,
              confirming,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters ? "Không có đăng ký phù hợp bộ lọc" : "Chưa có lượt đăng ký gói nào"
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
