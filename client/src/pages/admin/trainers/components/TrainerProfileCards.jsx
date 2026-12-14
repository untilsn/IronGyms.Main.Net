import { Award, UserRound } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import AdminInfoItem from "@/components/admin/AdminInfoItem";
import { formatDate } from "@/utils/formatDateTime";
import { GENDER_LABEL } from "@/utils/memberStatus";

// Hồ sơ cá nhân (chỉ admin thấy: email, điện thoại, địa chỉ không công khai cho hội viên).
export function TrainerInfoCard({ trainer }) {
  const address = [trainer.addressLine, trainer.ward, trainer.province]
    .filter(Boolean)
    .join(", ");

  return (
    <AdminCard title="Thông tin cá nhân" icon={UserRound}>
      <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <AdminInfoItem label="Họ và tên">{trainer.fullName}</AdminInfoItem>
        <AdminInfoItem label="Email">{trainer.email}</AdminInfoItem>
        <AdminInfoItem label="Số điện thoại">{trainer.phoneNumber}</AdminInfoItem>
        <AdminInfoItem label="Giới tính">
          {GENDER_LABEL[trainer.gender]}
        </AdminInfoItem>
        <AdminInfoItem label="Ngày sinh">
          {formatDate(trainer.dateOfBirth)}
        </AdminInfoItem>
        <AdminInfoItem label="Địa chỉ" className="sm:col-span-2">
          {address}
        </AdminInfoItem>
      </dl>
    </AdminCard>
  );
}

// Lời giới thiệu hiện công khai cho hội viên khi họ chọn PT (chuyên môn nằm ở thẻ Tổng quan).
export function TrainerBioCard({ trainer, editTo, editState }) {
  return (
    <AdminCard title="Giới thiệu" icon={Award}>
      {trainer.bio ? (
        <p className="leading-relaxed whitespace-pre-line text-base-content/85">
          {trainer.bio}
        </p>
      ) : (
        <p className="text-base-content/40">
          Chưa có lời giới thiệu.{" "}
          <Link
            to={editTo}
            state={editState}
            className="text-primary hover:underline"
          >
            Thêm giới thiệu
          </Link>
        </p>
      )}
    </AdminCard>
  );
}
