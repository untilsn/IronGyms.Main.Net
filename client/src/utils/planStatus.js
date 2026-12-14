export const PLAN_STATUS = {
  active: { label: "Đang hoạt động", className: "bg-success/15 text-success" },
  inactive: { label: "Ngừng bán", className: "bg-base-300 text-base-content/60" },
};

export const getPlanStatus = (isActive) =>
  isActive ? PLAN_STATUS.active : PLAN_STATUS.inactive;
