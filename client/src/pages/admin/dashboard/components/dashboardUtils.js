const relativeFormatter = new Intl.RelativeTimeFormat("vi", { numeric: "auto" });

// "5 phút trước", "hôm qua"... cho dòng thời gian hoạt động.
export function timeAgo(iso, now = Date.now()) {
  const diffSec = Math.round((new Date(iso).getTime() - now) / 1000);
  const abs = Math.abs(diffSec);

  if (abs < 45) return "Vừa xong";
  if (abs < 3600) return relativeFormatter.format(Math.round(diffSec / 60), "minute");
  if (abs < 86_400) return relativeFormatter.format(Math.round(diffSec / 3600), "hour");
  return relativeFormatter.format(Math.round(diffSec / 86_400), "day");
}

// So sánh với kỳ trước: trả về chữ gợi ý + tông màu. Kỳ trước = 0 thì không tính được phần trăm.
export function compareHint(current, previous, suffix) {
  if (current == null || previous == null) return {};
  if (previous === 0) {
    return { hint: current > 0 ? `Mới phát sinh ${suffix}` : `Chưa có ${suffix}` };
  }

  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return { hint: `Bằng ${suffix}` };

  return {
    hint: `${percent > 0 ? "+" : "−"}${Math.abs(percent)}% so với ${suffix}`,
  };
}
