import { ArrowLeft, Banknote } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import Button from "@/components/ui/Button";
import { useAdminMembership } from "@/hooks/admin/useAdminMemberships";

import MembershipMemberCard from "./components/MembershipMemberCard";
import MembershipOverviewCard from "./components/MembershipOverviewCard";
import MembershipPaymentsCard from "./components/MembershipPaymentsCard";
import {
  MembershipPtCard,
  MembershipSiblingsCard,
} from "./components/MembershipSideCards";
import { useMembershipActions } from "./useMembershipActions";

function PageSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="h-56 animate-pulse rounded-box bg-base-200" />
        <div className="h-40 animate-pulse rounded-box bg-base-200" />
      </div>
      <div className="h-72 animate-pulse rounded-box bg-base-200" />
    </div>
  );
}

function MembershipDetailContent({ id }) {
  const location = useLocation();
  // Danh sách truyền sang địa chỉ của chính nó (kèm bộ lọc/trang) để nút Quay lại về đúng chỗ.
  const backTo = location.state?.backTo ?? "/admin/memberships";

  const { data: membership, isLoading, isError, refetch } = useAdminMembership(id);
  const { canConfirmCod, askCod, confirming } = useMembershipActions();

  const back = (
    <Link
      to={backTo}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-base-content/60 transition-colors hover:text-primary"
    >
      <ArrowLeft size={16} /> Danh sách đăng ký gói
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

  if (isError || !membership) {
    return (
      <>
        {back}
        <div className="flex flex-col items-center gap-3 rounded-box border border-error/30 bg-error/5 px-6 py-12 text-center">
          <p className="text-sm text-error">
            Không tìm thấy lượt đăng ký hoặc không tải được thông tin.
          </p>
          <Button size="sm" variant="ghost" fullWidth={false} onClick={() => refetch()}>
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
        title={membership.memberName}
        description={`Đăng ký gói "${membership.planName}": thời hạn, buổi PT và giao dịch thanh toán.`}
        actions={
          canConfirmCod(membership) && (
            <Button
              size="sm"
              fullWidth={false}
              leftIcon={<Banknote size={14} />}
              loading={confirming}
              onClick={() => askCod(membership)}
            >
              Xác nhận đã thu tiền
            </Button>
          )
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <MembershipOverviewCard membership={membership} />
          <MembershipPaymentsCard payments={membership.payments} />
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <MembershipMemberCard membership={membership} />
          <MembershipPtCard membership={membership} />
          <MembershipSiblingsCard items={membership.otherMemberships} />
        </div>
      </div>
    </>
  );
}

// key={id}: chuyển sang lượt đăng ký khác (từ thẻ "Gói khác") thì dựng lại toàn bộ trang.
export default function MembershipDetailPage() {
  const { id } = useParams();
  return <MembershipDetailContent key={id} id={id} />;
}
