import { CalendarOff, Lock } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getAccountStatus } from "@/utils/memberStatus";
import { getAvailabilityStatus } from "@/utils/trainerStatus";

import SpecializationTags from "./SpecializationTags";

// Thẻ đầu trang chi tiết: ai, trạng thái gì, và có việc gì cần admin để ý không.
export default function TrainerOverviewCard({ trainer }) {
  return (
    <AdminCard title="Tổng quan">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar
          src={trainer.avatarUrl}
          name={trainer.fullName}
          className="size-20 text-3xl"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-2xl font-bold tracking-wide">
            {trainer.fullName}
          </p>
          <p className="truncate text-sm text-base-content/60">
            {trainer.email}
          </p>
          <p className="mt-1.5 text-sm text-base-content/60">
            <span className="font-semibold text-base-content">Tham gia:</span>{" "}
            {formatDate(trainer.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
          <Pill cfg={getAccountStatus(trainer.isActive)} />
          <Pill cfg={getAvailabilityStatus(trainer.hasAvailability)} />
        </div>
      </div>

      <SpecializationTags
        value={trainer.specialization}
        emptyText="Chưa cập nhật chuyên môn"
        className="mt-5"
      />

      {!trainer.isActive && (
        <p className="mt-5 flex items-start gap-2.5 rounded-field bg-error/10 px-4 py-3 text-sm text-error">
          <Lock size={16} className="mt-0.5 shrink-0" />
          Tài khoản đang bị khoá: PT không đăng nhập được và không hiện trong
          danh sách PT của hội viên.
        </p>
      )}

      {trainer.isActive && !trainer.hasAvailability && (
        <p className="mt-5 flex items-start gap-2.5 rounded-field bg-warning/10 px-4 py-3 text-sm text-warning">
          <CalendarOff size={16} className="mt-0.5 shrink-0" />
          PT chưa đặt giờ rảnh nên hội viên chưa đặt lịch được. PT tự đặt ở mục
          Giờ rảnh trong khu tài khoản.
        </p>
      )}
    </AdminCard>
  );
}
