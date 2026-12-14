import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import NativeSelect from "@/components/ui/NativeSelect";
import SearchInput from "@/components/ui/SearchInput";
import {
  useAdminPlans,
  useSetPlanStatus,
} from "@/hooks/admin/useAdminMembershipPlans";
import { useConfirm } from "@/hooks/useConfirm";
import { useTableParams } from "@/hooks/useTableParams";
import { foldVietnamese } from "@/utils/searchText";

import PlanFormDrawer from "./components/PlanFormDrawer";
import { planColumns } from "./components/planColumns";

const DEFAULTS = {
  search: "",
  status: "", // "" | active | inactive
  type: "", // "" | pt | regular
  sort: "durationDays",
  dir: "asc",
  page: 1,
  pageSize: 10,
};

// Khớp accessorKey của các cột sắp xếp được trong planColumns.
const SORTABLE_KEYS = [
  "name",
  "price",
  "durationDays",
  "ptSessionCount",
  "activeMemberCount",
];

export default function AdminMembershipPlansPage() {
  const [params, setParams] = useTableParams({ defaults: DEFAULTS });
  const [searchKey, setSearchKey] = useState(0); // đổi key để reset ô tìm kiếm
  const [createDrawer, setCreateDrawer] = useState({ open: false, key: 0 });
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();

  const { data: plans = [], isLoading, isFetching, isError, refetch } = useAdminPlans();
  const setStatus = useSetPlanStatus();

  const sortKey = SORTABLE_KEYS.includes(params.sort) ? params.sort : DEFAULTS.sort;
  const desc = params.dir === "desc";

  // Gói ít nên lọc, sắp xếp và phân trang ngay trên trình duyệt.
  const filtered = useMemo(() => {
    const q = foldVietnamese(params.search.trim());
    const list = plans.filter(
      (p) =>
        (!q || foldVietnamese(p.name).includes(q)) &&
        (!params.status || (params.status === "active") === p.isActive) &&
        (!params.type || (params.type === "pt") === p.ptSessionCount > 0),
    );
    const dir = desc ? -1 : 1;
    return list.sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      const cmp = typeof x === "string" ? x.localeCompare(y, "vi") : x - y;
      return cmp * dir || a.name.localeCompare(b.name, "vi");
    });
  }, [plans, params.search, params.status, params.type, sortKey, desc]);

  const pageRows = filtered.slice(
    (params.page - 1) * params.pageSize,
    params.page * params.pageSize,
  );

  const sorting = [{ id: sortKey, desc }];
  const handleSortingChange = (updater) => {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next[0]) setParams({ sort: next[0].id, dir: next[0].desc ? "desc" : "asc" });
  };

  const hasFilters = Boolean(params.search || params.status || params.type);
  const clearFilters = () => {
    setSearchKey((k) => k + 1);
    setParams({ search: "", status: "", type: "" });
  };

  const backTo = `${location.pathname}${location.search}`;
  const goDetail = (plan, edit = false) =>
    navigate(`/admin/membership-plans/${plan.id}`, { state: { backTo, edit } });
  const openCreate = () => setCreateDrawer({ open: true, key: Date.now() });

  const handleToggleStatus = async (plan) => {
    const next = !plan.isActive;
    const ok = await confirm({
      title: next ? "Mở bán lại gói tập?" : "Ngừng bán gói tập?",
      description: next
        ? `Gói "${plan.name}" sẽ hiển thị lại ở trang Bảng giá và hội viên có thể đăng ký.`
        : `Gói "${plan.name}" sẽ ẩn khỏi trang Bảng giá. Hội viên đang dùng gói vẫn giữ quyền lợi đến hết hạn.`,
      confirmText: next ? "Mở bán lại" : "Ngừng bán",
      variant: next ? "primary" : "warning",
    });
    if (ok) setStatus.mutate({ id: plan.id, isActive: next });
  };

  return (
    <>
      <AdminPageHeader
        title="Gói tập"
        description="Cấu hình giá, thời hạn, số buổi PT và quyền lợi của từng gói."
        adminOnly
        actions={
          <Button size="sm" fullWidth={false} onClick={openCreate}>
            <Plus size={16} /> Thêm gói tập
          </Button>
        }
      />

      <div className="space-y-4">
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

          {hasFilters && (
            <Button size="sm" variant="ghost" fullWidth={false} onClick={clearFilters}>
              Xoá bộ lọc
            </Button>
          )}
        </div>

        {isError ? (
          <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-10 text-center">
            <p className="text-sm text-error">Không tải được danh sách gói tập.</p>
            <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : (
          <DataTable
            columns={planColumns}
            data={pageRows}
            getRowId={(p) => p.id}
            meta={{
              onView: (p) => goDetail(p),
              onEdit: (p) => goDetail(p, true),
              onToggleStatus: handleToggleStatus,
              linkState: { backTo },
            }}
            loading={isLoading}
            fetching={isFetching}
            emptyText={hasFilters ? "Không có gói phù hợp bộ lọc" : "Chưa có gói tập nào"}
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

      <PlanFormDrawer
        key={createDrawer.key}
        open={createDrawer.open}
        onClose={() => setCreateDrawer((d) => ({ ...d, open: false }))}
      />
    </>
  );
}
