import { Clock } from "lucide-react";

import AdminCard from "@/components/admin/AdminCard";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import { useAdminCheckIns } from "@/hooks/admin/useAdminCheckIns";
import { getCheckInMethod } from "@/utils/checkInStatus";
import { formatTime } from "@/utils/formatTime";

const RECENT_COUNT = 8;
const REFRESH_MS = 20 * 1000;

// Bỏ from/to = backend lấy "hôm nay" theo giờ VN, nên danh sách tự sang ngày mới sau nửa đêm.
const PARAMS = { page: 1, pageSize: RECENT_COUNT };

export default function TodayCheckInsCard() {
  const { data, isLoading, isError, refetch } = useAdminCheckIns(PARAMS, {
    refetchInterval: REFRESH_MS,
  });
  const items = data?.items ?? [];
  const total = data?.totalCount ?? 0;

  return (
    <AdminCard
      title="Lượt vào hôm nay"
      icon={Clock}
      action={
        <Button to="/admin/checkins/history" size="xs" variant="ghost">
          Xem lịch sử
        </Button>
      }
    >
      {isError ? (
        <div className="flex flex-col items-center gap-3 py-6 text-center">
          <p className="text-sm text-error">Không tải được danh sách.</p>
          <Button size="xs" variant="ghost" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-base-content/55">
            <span className="mr-1.5 font-display text-3xl font-bold text-base-content tabular-nums">
              {isLoading ? "—" : total}
            </span>
            lượt vào
          </p>

          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-10 animate-pulse rounded bg-base-300"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="py-6 text-center text-sm text-base-content/45">
              Chưa có ai check-in hôm nay.
            </p>
          ) : (
            <ul className="divide-y divide-base-content/10">
              {items.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-11 shrink-0 text-sm text-base-content/60 tabular-nums">
                    {formatTime(c.checkedInAt)}
                  </span>
                  <Avatar src={c.memberAvatarUrl} name={c.memberName} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {c.memberName}
                    </p>
                    {c.planName && (
                      <p className="truncate text-xs text-base-content/45">
                        {c.planName}
                      </p>
                    )}
                  </div>
                  <Pill
                    cfg={getCheckInMethod(c.method)}
                    className="px-2 py-0.5 text-[11px]"
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </AdminCard>
  );
}
