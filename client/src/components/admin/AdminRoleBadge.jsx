import StatusBadge from "@/components/ui/StatusBadge";
import { ADMIN_ROLE_BADGE } from "@/utils/adminRoles";

export default function AdminRoleBadge({ role, className }) {
  return (
    <StatusBadge
      config={ADMIN_ROLE_BADGE[role]}
      fallback={role}
      className={className}
    />
  );
}
