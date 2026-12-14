import { useEffect, useState } from "react";

import AdminPageHeader from "@/components/admin/AdminPageHeader";
import {
  useManualCheckIn,
  useScanCheckIn,
} from "@/hooks/admin/useAdminCheckIns";

import CheckInResultCard from "./components/CheckInResultCard";
import ScanPanel from "./components/ScanPanel";
import TodayCheckInsCard from "./components/TodayCheckInsCard";

// Kết quả tự tắt để không để thông tin của hội viên trước nằm lại trên màn hình cho người đứng sau.
const RESULT_VISIBLE_MS = 15 * 1000;

export default function CheckInKioskPage() {
  const scan = useScanCheckIn();
  const manual = useManualCheckIn();
  // null | { error } | { message, data }
  const [outcome, setOutcome] = useState(null);

  const busy = scan.isPending || manual.isPending;

  useEffect(() => {
    if (!outcome) return;
    const timer = setTimeout(() => setOutcome(null), RESULT_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [outcome]);

  const run = (mutation, arg, fallback) =>
    mutation
      .mutateAsync(arg)
      .then((res) => setOutcome({ message: res.message, data: res.data }))
      .catch((error) =>
        setOutcome({ error: error?.response?.data?.message || fallback }),
      );

  const handleScan = (token) =>
    run(scan, token, "Không kiểm tra được mã QR, vui lòng quét lại");
  const handleManual = (memberId) =>
    run(manual, memberId, "Không check-in được, vui lòng thử lại");

  return (
    <>
      <AdminPageHeader
        title="Check-in tại quầy"
        description="Cho hội viên vào phòng tập bằng mã QR hoặc nhập tay."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="space-y-6">
          <ScanPanel busy={busy} onScan={handleScan} onManual={handleManual} />
          <div aria-live="polite">
            <CheckInResultCard
              outcome={outcome}
              onDismiss={() => setOutcome(null)}
            />
          </div>
        </div>

        <TodayCheckInsCard />
      </div>
    </>
  );
}
