// Trạng thái doanh thu của một dòng hàng (SaleStatus ở backend). Chỉ "Paid" mới là doanh thu.
export const SALE_STATUS = {
  Paid: { label: "Đã thu", className: "bg-success/15 text-success" },
  Pending: { label: "Chờ thu", className: "bg-warning/15 text-warning" },
  Returned: { label: "Hoàn / huỷ", className: "bg-error/15 text-error" },
};

export const getSaleStatus = (status) =>
  SALE_STATUS[status] ?? {
    label: status ?? "—",
    className: "bg-base-300 text-base-content/70",
  };
