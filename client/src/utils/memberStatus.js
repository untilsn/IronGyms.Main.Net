export const ACCOUNT_STATUS = {
  active: { label: "Hoạt động", className: "bg-success/15 text-success" },
  locked: { label: "Bị khoá", className: "bg-error/15 text-error" },
};

export const getAccountStatus = (isActive) =>
  isActive ? ACCOUNT_STATUS.active : ACCOUNT_STATUS.locked;

export const MEMBERSHIP_STATUS = {
  Active: { label: "Còn hạn", className: "bg-success/15 text-success" },
  Expired: { label: "Hết hạn", className: "bg-warning/15 text-warning" },
  None: { label: "Chưa có gói", className: "bg-base-300 text-base-content/70" },
};

export const getMembershipStatus = (status) =>
  MEMBERSHIP_STATUS[status] ?? MEMBERSHIP_STATUS.None;

export const GENDER_LABEL = { Male: "Nam", Female: "Nữ", Other: "Khác" };
export const GENDER_OPTIONS = Object.entries(GENDER_LABEL).map(
  ([value, label]) => ({ value, label }),
);
