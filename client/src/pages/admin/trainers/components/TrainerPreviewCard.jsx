import { Eye } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";

import SpecializationTags from "./SpecializationTags";

// Xem trước đúng những gì hội viên thấy khi chọn PT: ảnh, tên, chuyên môn, giới thiệu.
// Email và số điện thoại cố ý không hiện (backend cũng không trả cho hội viên).
export default function TrainerPreviewCard({
  fullName,
  specialization,
  bio,
  avatarUrl,
}) {
  const name = fullName?.trim();
  const intro = bio?.trim();

  return (
    <AdminCard title="Hội viên sẽ thấy" icon={Eye}>
      <div className="flex items-center gap-4">
        <Avatar
          src={avatarUrl}
          name={name || "?"}
          className="size-16 text-2xl"
        />
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold">
            {name || (
              <span className="font-sans text-sm font-normal text-base-content/40">
                Họ và tên PT
              </span>
            )}
          </p>
          <SpecializationTags
            value={specialization}
            max={3}
            emptyText="Chưa có chuyên môn"
            className="mt-1.5"
          />
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-base-content/70 line-clamp-6">
        {intro || (
          <span className="text-base-content/40">Chưa có lời giới thiệu.</span>
        )}
      </p>
    </AdminCard>
  );
}
