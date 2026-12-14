import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { adminMembersApi } from "@/api/admin/membersApi";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ExportMenu from "@/components/admin/ExportMenu";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminMembers,
  useSetMemberStatus,
} from "@/hooks/admin/useAdminMembers";
import { useTableParams } from "@/hooks/useTableParams";
import { cn } from "@/utils/cn";
import { exportData, fetchAllPages } from "@/utils/exportData";
import { fieldBaseClass, fieldNormalClass } from "@/utils/fieldStyles";
import { notify } from "@/utils/toast";
import MemberFormDrawer from "./components/MemberFormDrawer";
import { memberColumns, memberExportColumns } from "./components/memberColumns";
import { useConfirm } from "@/hooks/useConfirm";

const DEFAULTS = {
  search: "",
  accountStatus: "",
  membershipStatus: "",
  from: "",
  to: "",
  sort: "createdAt",
  dir: "desc",
  page: 1,
  pageSize: 10,
};

const SORT_PRESETS = [
  { value: "createdAt:desc", label: "Mới tham gia nhất" },
  { value: "createdAt:asc", label: "Tham gia lâu nhất" },
  { value: "fullName:asc", label: "Tên A → Z" },
  { value: "fullName:desc", label: "Tên Z → A" },
  { value: "updatedAt:desc", label: "Cập nhật gần nhất" },
];

const controlClass = cn(fieldBaseClass, fieldNormalClass, "w-auto");

export default function AdminMembersPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [rowSelection, setRowSelection] = useState({});
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  // Drawer chỉ còn dùng để THÊM hội viên; xem/sửa nằm ở trang chi tiết.
  const [createDrawer, setCreateDrawer] = useState({ open: false, key: 0 });
  const navigate = useNavigate();
  const location = useLocation();
  const [exporting, setExporting] = useState(false);
  const confirm = useConfirm();

  // Đổi bất kỳ bộ lọc/trang nào thì bỏ chọn (lựa chọn chỉ có nghĩa trong trang hiện tại).
  const change = (patch) => {
    setRowSelection({});
    setParams(patch);
  };

  const queryParams = useMemo(
    () => ({
      search: params.search || undefined,
      accountStatus: params.accountStatus || undefined,
      membershipStatus: params.membershipStatus || undefined,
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
    useAdminMembers(queryParams);
  const setStatus = useSetMemberStatus();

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
    params.search ||
    params.accountStatus ||
    params.membershipStatus ||
    params.from ||
    params.to,
  );

  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    change({
      search: "",
      accountStatus: "",
      membershipStatus: "",
      from: "",
      to: "",
    });
  };

  // Truyền địa chỉ hiện tại (kèm bộ lọc, trang) để nút Quay lại ở trang chi tiết về đúng chỗ.
  const goDetail = (member, edit = false) =>
    navigate(`/admin/members/${member.id}`, {
      state: { backTo: `${location.pathname}${location.search}`, edit },
    });
  const openCreate = () => setCreateDrawer({ open: true, key: Date.now() });

  const handleToggleLock = async (member) => {
    const next = !member.isActive;
    const ok = await confirm({
      title: next ? "Mở khoá tài khoản?" : "Khoá tài khoản?",
      description: next
        ? `Hội viên "${member.fullName}" sẽ đăng nhập và sử dụng dịch vụ trở lại.`
        : `Hội viên "${member.fullName}" sẽ không thể đăng nhập cho tới khi được mở khoá.`,
      confirmText: next ? "Mở khoá" : "Khoá tài khoản",
      variant: next ? "primary" : "danger",
    });
    if (ok) setStatus.mutate({ id: member.id, isActive: next });
  };

  // Có chọn dòng -> xuất các dòng đã chọn; không chọn -> xuất TẤT CẢ kết quả đang lọc.
  const handleExport = async (type) => {
    setExporting(true);
    try {
      const rows = selectedCount
        ? items.filter((m) => rowSelection[m.id])
        : await fetchAllPages(({ page, pageSize }) =>
            adminMembersApi.list({ ...queryParams, page, pageSize }),
          );
      if (rows.length === 0) return;

      await exportData(type, {
        columns: memberExportColumns,
        rows,
        filename: `hoi-vien-${new Date().toISOString().slice(0, 10)}`,
        title: "Danh sách hội viên",
        sheetName: "Hội viên",
      });
      notify.success(`Đã xuất ${rows.length} hội viên`);
    } catch (error) {
      notify.apiError(error, "Xuất dữ liệu thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Hội viên"
        description="Danh sách hội viên, chi tiết từng người và khoá / mở khoá tài khoản."
        adminOnly
      />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchInput
            key={searchKey}
            value={params.search}
            onSearch={(search) => change({ search })}
            placeholder="Tìm theo tên, email, số điện thoại"
            className="min-w-64 flex-1"
          />
          <ExportMenu
            onExport={handleExport}
            loading={exporting}
            disabled={totalCount === 0}
            selectedCount={selectedCount}
          />
          <Button size="sm" fullWidth={false} onClick={openCreate}>
            <Plus size={16} /> Thêm hội viên
          </Button>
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
            aria-label="Tình trạng gói tập"
            value={params.membershipStatus}
            onChange={(e) => change({ membershipStatus: e.target.value })}
            selectClassName="w-auto"
          >
            <option value="">Mọi gói tập</option>
            <option value="active">Còn hạn</option>
            <option value="expired">Hết hạn</option>
            <option value="none">Chưa có gói</option>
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
            {/* Sort theo cột khác (email...) bằng cách bấm tiêu đề cột, preset sẽ hiện trống */}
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
            <span>Đã chọn {selectedCount} hội viên</span>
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
              Không tải được danh sách hội viên.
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
            columns={memberColumns}
            data={items}
            getRowId={(m) => m.id}
            meta={{
              onView: (m) => goDetail(m),
              onEdit: (m) => goDetail(m, true),
              onToggleLock: handleToggleLock,
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={
              hasFilters
                ? "Không có hội viên phù hợp bộ lọc"
                : "Chưa có hội viên nào"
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

      <MemberFormDrawer
        key={createDrawer.key}
        open={createDrawer.open}
        onClose={() => setCreateDrawer((d) => ({ ...d, open: false }))}
      />
    </>
  );
}
