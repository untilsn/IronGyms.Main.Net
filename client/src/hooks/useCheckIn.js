import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import { checkInApi } from "@/api/checkInApi";
import { dashboardApi } from "@/api/dashboardApi";

// Đổi mã khi còn chừng này giây để lúc hội viên đưa điện thoại ra quét luôn có mã còn hạn.
const REFRESH_AHEAD_SECONDS = 10;
// Lỗi mạng/server thì đợi rồi mới thử lại, tránh gọi dồn mỗi giây.
const RETRY_DELAY_MS = 5000;
const ARRIVAL_POLL_MS = 4000;

// Mã QR sống ngắn (~90 giây) và mỗi lần xin mã mới thì mã cũ hết hiệu lực, nên đây là một vòng lặp
// "xin mã -> đếm ngược -> xin mã mới", không phải dữ liệu để cache -> không dùng react-query.
// Hạn tính từ đồng hồ máy khách lúc nhận mã (expiresInSeconds), không đọc expiresAt của server,
// để điện thoại lệch giờ vài phút cũng không làm mã bị coi là hết hạn sớm/muộn.
export function useCheckInQr() {
  const [qr, setQr] = useState(null); // { token, lifetime }
  const [remaining, setRemaining] = useState(0);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const deadlineRef = useRef(0);
  const pendingRef = useRef(false);
  const retryAtRef = useRef(0);

  const refresh = useCallback((force = false) => {
    if (pendingRef.current) return;
    if (!force && Date.now() < retryAtRef.current) return;

    pendingRef.current = true;
    setPending(true);
    checkInApi
      .issueQr()
      .then((data) => {
        deadlineRef.current = Date.now() + data.expiresInSeconds * 1000;
        setQr({ token: data.token, lifetime: data.expiresInSeconds });
        setRemaining(data.expiresInSeconds);
        setError(null);
      })
      .catch((e) => {
        retryAtRef.current = Date.now() + RETRY_DELAY_MS;
        setError(
          e?.response?.data?.message ||
            "Không tạo được mã QR, kiểm tra kết nối rồi thử lại.",
        );
      })
      .finally(() => {
        pendingRef.current = false;
        setPending(false);
      });
  }, []);

  useEffect(() => {
    const tick = () => {
      const left = Math.ceil((deadlineRef.current - Date.now()) / 1000);
      setRemaining(Math.max(0, left));
      // Tab đang ẩn (khoá màn hình) thì không xin mã; mở lại sẽ xin ngay vì mã đã cũ.
      if (left <= REFRESH_AHEAD_SECONDS && !document.hidden) refresh();
    };

    tick();
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh]);

  return {
    token: qr?.token ?? null,
    lifetime: qr?.lifetime ?? 0,
    remaining,
    error,
    pending,
    // Nút "Tạo mã mới" của hội viên: bỏ qua thời gian chờ thử lại.
    refresh: () => refresh(true),
  };
}

// Hội viên không có tín hiệu nào cho biết quầy đã quét xong. Trong lúc mở trang, hỏi tổng quan mỗi vài
// giây: có lượt check-in MỚI (khác lượt mới nhất lúc mở trang) nghĩa là vừa được cho vào.
export function useCheckInArrival() {
  const queryClient = useQueryClient();
  const [arrival, setArrival] = useState(null); // { id, checkedInAt }

  useEffect(() => {
    let baseline; // undefined = chưa đọc lần đầu; null = chưa có lượt nào
    let stopped = false;

    const poll = async () => {
      if (document.hidden) return;
      try {
        const summary = await dashboardApi.getMemberSummary();
        if (stopped) return;
        const latest = summary.recentCheckIns?.[0];
        if (baseline === undefined) {
          baseline = latest?.id ?? null;
          return;
        }
        if (latest && latest.id !== baseline) {
          baseline = latest.id;
          setArrival({ id: latest.id, checkedInAt: latest.checkedInAt });
          queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          queryClient.invalidateQueries({ queryKey: ["checkins"] });
        }
      } catch {
        // Mạng chập chờn: lần hỏi sau tự thử lại.
      }
    };

    poll();
    const timer = setInterval(poll, ARRIVAL_POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [queryClient]);

  return { arrival, dismiss: () => setArrival(null) };
}

// ---------------------------- Lịch sử check-in ----------------------------

export function useMyCheckIns(params) {
  return useQuery({
    queryKey: ["checkins", "mine", params],
    queryFn: () => checkInApi.getMine(params),
    // Đổi trang / bộ lọc thì giữ danh sách cũ mờ đi thay vì nhấp nháy skeleton.
    placeholderData: keepPreviousData,
  });
}

export function useMyCheckInSummary() {
  return useQuery({
    queryKey: ["checkins", "summary"],
    queryFn: checkInApi.getMySummary,
  });
}
