import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import { getCheckInMethod } from "@/utils/checkInStatus";
import { formatDate } from "@/utils/formatDateTime";
import { formatTime } from "@/utils/formatTime";

const MUTED = <span className="text-base-content/30">—</span>;

// Backend luôn sắp mới nhất trước nên không cột nào sort được.
export const checkInColumns = [
  {
    accessorKey: "checkedInAt",
    header: "Thời gian",
    enableSorting: false,
    cell: ({ getValue }) => (
      <div className="whitespace-nowrap">
        <p className="font-medium tabular-nums">{formatTime(getValue())}</p>
        <p className="text-xs text-base-content/45">{formatDate(getValue())}</p>
      </div>
    ),
  },
  {
    accessorKey: "memberName",
    header: "Hội viên",
    enableSorting: false,
    cell: ({ row }) => {
      const c = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar src={c.memberAvatarUrl} name={c.memberName} />
          <div className="min-w-0">
            <p className="font-medium">{c.memberName}</p>
            {c.memberPhone && (
              <p className="truncate text-xs text-base-content/45">
                {c.memberPhone}
              </p>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "planName",
    header: "Gói tập",
    enableSorting: false,
    // Null với lượt check-in cũ, tạo trước khi backend lưu gói đã cho vào.
    cell: ({ getValue }) => getValue() ?? MUTED,
  },
  {
    accessorKey: "method",
    header: "Hình thức",
    enableSorting: false,
    cell: ({ getValue }) => <Pill cfg={getCheckInMethod(getValue())} />,
  },
  {
    accessorKey: "staffName",
    header: "Nhân viên",
    enableSorting: false,
    // Chỉ có với check-in tay do Staff thực hiện.
    cell: ({ getValue }) => getValue() ?? MUTED,
  },
];

export const checkInExportColumns = [
  {
    header: "Thời gian",
    value: (c) => `${formatTime(c.checkedInAt)} ${formatDate(c.checkedInAt)}`,
  },
  { header: "Hội viên", value: (c) => c.memberName },
  { header: "Số điện thoại", value: (c) => c.memberPhone },
  { header: "Gói tập", value: (c) => c.planName ?? "" },
  { header: "Hình thức", value: (c) => getCheckInMethod(c.method).label },
  { header: "Nhân viên", value: (c) => c.staffName ?? "" },
];
