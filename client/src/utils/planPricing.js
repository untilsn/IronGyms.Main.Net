const DAYS_PER_MONTH = 30;

export function durationLabel(days) {
  if (days % 365 === 0) return `${days / 365} năm`;
  if (days % 30 === 0) return `${days / 30} tháng`;
  if (days % 7 === 0) return `${days / 7} tuần`;
  return `${days} ngày`;
}

// Thêm các trường chỉ để hiển thị: nhãn thời hạn, giá/tháng, % tiết kiệm.
// Gói chuẩn để so sánh là gói ngắn nhất từ 30 ngày trở lên. Gói dưới 30 ngày không tính giá/tháng.
export function enrichPlans(plans) {
  const baseline = plans
    .filter((p) => p.durationDays >= DAYS_PER_MONTH)
    .sort((a, b) => a.durationDays - b.durationDays)[0];
  const baselinePerMonth = baseline
    ? baseline.price / (baseline.durationDays / DAYS_PER_MONTH)
    : null;

  return plans.map((plan) => {
    const perMonth =
      plan.durationDays >= DAYS_PER_MONTH
        ? plan.price / (plan.durationDays / DAYS_PER_MONTH)
        : null;
    const saving =
      baselinePerMonth && perMonth && plan.id !== baseline.id
        ? Math.round((1 - perMonth / baselinePerMonth) * 100)
        : 0;

    return {
      ...plan,
      features: plan.features ?? [],
      durationLabel: durationLabel(plan.durationDays),
      perMonth,
      savingPercent: saving >= 5 ? saving : 0, // chênh dưới 5% thì không đáng khoe
    };
  });
}
