import { ArrowLeft, Pencil } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import Switch from "@/components/ui/Switch";
import {
  useAdminMember,
  useSetMemberStatus,
  useUpdateMember,
} from "@/hooks/admin/useAdminMembers";

import MemberMembershipsCard from "./components/MemberMembershipsCard";
import MemberOverviewCard from "./components/MemberOverviewCard";
import MemberPaymentsCard from "./components/MemberPaymentsCard";
import MemberProfileCard from "./components/MemberProfileCard";
import MemberStatsCard from "./components/MemberStatsCard";
import { useConfirm } from "@/hooks/useConfirm";

const FORM_ID = "member-profile-form";

function PageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="h-44 animate-pulse rounded-box bg-base-200" />
        <div className="h-72 animate-pulse rounded-box bg-base-200" />
      </div>
      <div className="h-96 animate-pulse rounded-box bg-base-200" />
    </div>
  );
}

function MemberDetailContent({ id }) {
  const location = useLocation();
  const confirm = useConfirm();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để nút Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/members";

  const { data: member, isLoading, isError, refetch } = useAdminMember(id);
  const update = useUpdateMember();
  const setStatus = useSetMemberStatus();
  // Bấm biểu tượng bút ở danh sách thì mở thẳng chế độ sửa.
  const [editing, setEditing] = useState(Boolean(location.state?.edit));

  const handleSubmit = (payload) =>
    update.mutate({ id, payload }, { onSuccess: () => setEditing(false) });

  const handleToggleStatus = async () => {
    const next = !member.isActive;

    const ok = await confirm({
      title: next ? "Mở khoá tài khoản?" : "Khoá tài khoản?",
      description: next
        ? `Hội viên "${member.fullName}" sẽ đăng nhập và sử dụng dịch vụ trở lại.`
        : `Hội viên "${member.fullName}" sẽ không thể đăng nhập cho tới khi được mở khoá.`,
      confirmText: next ? "Mở khoá" : "Khoá tài khoản",
      variant: next ? "primary" : "danger",
    });
    if (ok) setStatus.mutate({ id, isActive: next });
  };

  const back = (
    <Link
      to={backTo}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Danh sách hội viên
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {back}
        <PageSkeleton />
      </>
    );
  }

  if (isError || !member) {
    return (
      <>
        {back}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy hội viên hoặc không tải được thông tin.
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
      </>
    );
  }

  return (
    <>
      {back}

      <AdminPageHeader
        title={member.fullName}
        description="Thông tin hội viên, gói tập và lịch sử giao dịch."
        adminOnly
        actions={
          <>
            <Switch
              label="Tài khoản hoạt động"
              checked={member.isActive}
              onChange={handleToggleStatus}
              disabled={setStatus.isPending}
              className="mr-2 self-center"
            />
            {editing ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth={false}
                  disabled={update.isPending}
                  onClick={() => setEditing(false)}
                >
                  Huỷ
                </Button>
                <Button
                  type="submit"
                  form={FORM_ID}
                  size="sm"
                  fullWidth={false}
                  loading={update.isPending}
                >
                  Lưu thay đổi
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                fullWidth={false}
                leftIcon={<Pencil size={14} />}
                onClick={() => setEditing(true)}
              >
                Chỉnh sửa
              </Button>
            )}
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <MemberOverviewCard member={member} />
          {/* key đổi theo chế độ + lần cập nhật cuối: Huỷ hoặc lưu xong thì form dựng lại từ dữ liệu mới */}
          <MemberProfileCard
            key={`${editing}-${member.updatedAt}`}
            member={member}
            editing={editing}
            formId={FORM_ID}
            onSubmit={handleSubmit}
          />
          <MemberMembershipsCard memberships={member.memberships} />
          <MemberPaymentsCard payments={member.recentPayments} />
        </div>

        <div className="lg:sticky lg:top-6">
          <MemberStatsCard stats={member.stats} />
        </div>
      </div>
    </>
  );
}

// key={id}: đổi sang hội viên khác thì dựng lại toàn bộ (chế độ sửa không "dính" sang người khác).
export default function MemberDetailPage() {
  const { id } = useParams();
  return <MemberDetailContent key={id} id={id} />;
}
