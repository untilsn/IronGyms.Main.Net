import { Eye, Lock, LockOpen, Pencil } from "lucide-react";
import { Link } from "react-router-dom";

import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { formatDate } from "@/utils/formatDateTime";
import { getAccountStatus } from "@/utils/memberStatus";
import { getAvailabilityStatus } from "@/utils/trainerStatus";

import SpecializationTags from "./SpecializationTags";

const actionBtn =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-base-content/70 outline-none transition-colors hover:bg-base-200 hover:text-base-content focus-visible:ring-2 focus-visible:ring-primary/40";

// id / accessorKey của cột có thể sort phải trùng key sort mà backend hỗ trợ
// (AdminTrainerService.GetAllAsync: fullName, email, createdAt, updatedAt, upcoming).
export const trainerColumns = [
  {
    accessorKey: "fullName",
    header: "Huấn luyện viên",
    cell: ({ row, table }) => {
      const t = row.original;
      return (
        <div className="flex min-w-56 items-center gap-3">
          <Avatar src={t.avatarUrl} name={t.fullName} className="size-10" />
          <div className="min-w-0">
            <Link
              to={`/admin/trainers/${t.id}`}
              state={table.options.meta.linkState}
              className="block truncate font-medium transition-colors hover:text-primary"
            >
              {t.fullName}
            </Link>
            <p className="truncate text-xs text-base-content/50">{t.email}</p>
          </div>
        </div>
      );
    },
  },
  {
    id: "specialization",
    header: "Chuyên môn",
    enableSorting: false,
    cell: ({ row }) => (
      <div className="min-w-44">
        <SpecializationTags value={row.original.specialization} max={2} />
      </div>
    ),
  },
  {
    accessorKey: "phoneNumber",
    header: "Số điện thoại",
    enableSorting: false,
    cell: ({ getValue }) => getValue() || "—",
  },
  {
    id: "upcoming",
    accessorFn: (t) => t.upcomingSessionCount,
    header: "Buổi sắp tới",
    sortDescFirst: true,
    cell: ({ getValue }) =>
      getValue() > 0 ? (
        <span className="font-semibold tabular-nums">{getValue()}</span>
      ) : (
        <span className="text-base-content/40 tabular-nums">0</span>
      ),
  },
  {
    id: "availability",
    header: "Giờ rảnh",
    enableSorting: false,
    cell: ({ row }) => (
      <Pill cfg={getAvailabilityStatus(row.original.hasAvailability)} />
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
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
    id: "actions",
    header: () => <div className="w-full text-center">Thao tác</div>,
    enableSorting: false,
    cell: ({ row, table }) => {
      const { onView, onEdit, onToggleLock } = table.options.meta;
      const t = row.original;
      return (
        <div className="flex items-center justify-center gap-1">
          <button
            type="button"
            title="Xem chi tiết"
            aria-label="Xem chi tiết"
            className={actionBtn}
            onClick={() => onView(t)}
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            title="Chỉnh sửa"
            aria-label="Chỉnh sửa"
            className={actionBtn}
            onClick={() => onEdit(t)}
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            title={t.isActive ? "Khoá tài khoản" : "Mở khoá tài khoản"}
            aria-label={t.isActive ? "Khoá tài khoản" : "Mở khoá tài khoản"}
            className={actionBtn}
            onClick={() => onToggleLock(t)}
          >
            {t.isActive ? <Lock size={16} /> : <LockOpen size={16} />}
          </button>
        </div>
      );
    },
  },
];

// Cột xuất file (dạng text, khác cột hiển thị).
export const trainerExportColumns = [
  { header: "Họ tên", value: (t) => t.fullName },
  { header: "Email", value: (t) => t.email },
  { header: "Số điện thoại", value: (t) => t.phoneNumber },
  { header: "Chuyên môn", value: (t) => t.specialization },
  { header: "Buổi sắp tới", value: (t) => t.upcomingSessionCount },
  {
    header: "Giờ rảnh",
    value: (t) => getAvailabilityStatus(t.hasAvailability).label,
  },
  { header: "Ngày tạo", value: (t) => formatDate(t.createdAt) },
  {
    header: "Trạng thái tài khoản",
    value: (t) => getAccountStatus(t.isActive).label,
  },
];
