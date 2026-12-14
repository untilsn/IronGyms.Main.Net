import { Mail, Phone, User } from "lucide-react";
import { Link } from "react-router-dom";

import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";
import { useAuthStore } from "@/store/useAuthStore";

export default function MembershipMemberCard({ membership: m }) {
  // Trang hội viên chỉ Admin vào được - Staff không có liên kết để khỏi bấm vào trang 403.
  const isAdmin = useAuthStore((s) => s.user?.role === "Admin");

  return (
    <AdminCard title="Hội viên" icon={User}>
      <div className="flex items-center gap-4">
        <Avatar
          src={m.memberAvatarUrl}
          name={m.memberName}
          className="size-14 text-lg"
        />
        <div className="min-w-0">
          {isAdmin ? (
            <Link
              to={`/admin/members/${m.memberId}`}
              className="font-display text-lg font-bold transition-colors hover:text-primary"
            >
              {m.memberName}
            </Link>
          ) : (
            <p className="font-display text-lg font-bold">{m.memberName}</p>
          )}
          <p className="mt-1 flex items-center gap-2 text-sm text-base-content/60">
            <Mail size={14} className="shrink-0" />
            <span className="truncate">{m.memberEmail}</span>
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-base-content/60">
            <Phone size={14} className="shrink-0" />
            {m.memberPhone || "Chưa có số điện thoại"}
          </p>
        </div>
      </div>
    </AdminCard>
  );
}
