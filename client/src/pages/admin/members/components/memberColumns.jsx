import { Eye, Lock, LockOpen, Pencil } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getAccountStatus, getMembershipStatus } from "@/utils/memberStatus";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

// accessorKey của cột có thể sort phải trùng key sort mà backend hỗ trợ.
export const memberColumns = [
  {
    accessorKey: "fullName",
    header: "Họ tên",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar src={row.original.avatarUrl} name={row.original.fullName} />
        <span className="font-medium">{row.original.fullName}</span>
      </div>
    ),
  },
  { accessorKey: "email", header: "Email" },
  {
    accessorKey: "phoneNumber",
    header: "Số điện thoại",
    enableSorting: false,
    cell: ({ getValue }) => getValue() || "—",
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tham gia",
    sortDescFirst: true,
    cell: ({ getValue }) => formatDate(getValue()),
  },
  {
    id: "account",
    header: "Tài khoản",
    enableSorting: false,
    cell: ({ row }) => <Pill cfg={getAccountStatus(row.original.isActive)} />,
  },
  {
    id: "membership",
    header: "Gói tập",
    enableSorting: false,
    cell: ({ row }) => (
      <Pill cfg={getMembershipStatus(row.original.membershipStatus)} />
    ),
  },
  {
    id: "actions",
    header: () => <div className="w-full text-center">Thao tác</div>,
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onEdit, onToggleLock } = table.options.meta;
      const m = row.original;
      return (
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            title="Xem chi tiết"
            aria-label="Xem chi tiết"
            className={actionBtn}
            onClick={() => onView(m)}
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            className={actionBtn}
            onClick={() => onEdit(m)}
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            title={m.isActive ? "Khoá tài khoản" : "Mở khoá tài khoản"}
            aria-label={m.isActive ? "Khoá tài khoản" : "Mở khoá tài khoản"}
            className={actionBtn}
            onClick={() => onToggleLock(m)}
          >
            {m.isActive ? <Lock size={16} /> : <LockOpen size={16} />}
          </button>
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const memberExportColumns = [
  { header: "Họ tên", value: (m) => m.fullName },
  { header: "Email", value: (m) => m.email },
  { header: "Số điện thoại", value: (m) => m.phoneNumber },
  { header: "Ngày tham gia", value: (m) => formatDate(m.createdAt) },
  {
    header: "Trạng thái tài khoản",
    value: (m) => getAccountStatus(m.isActive).label,
  },
  {
    header: "Gói tập",
    value: (m) => getMembershipStatus(m.membershipStatus).label,
  },
];
