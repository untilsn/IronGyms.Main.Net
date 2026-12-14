// Còn từ 1 đến ngưỡng này thì coi là "sắp hết hàng".
// Phải khớp ProductStock.LowThreshold ở backend (DTOs/Shop/ProductQueryParameters.cs).
export const LOW_STOCK_THRESHOLD = 10;

// Trạng thái bán (Product.IsActive).
export const PRODUCT_STATUS = {
  active: { label: "Đang bán", className: "bg-success/15 text-success" },
  hidden: { label: "Đã ẩn", className: "bg-base-300 text-base-content/60" },
};

export const getProductStatus = (isActive) =>
  isActive ? PRODUCT_STATUS.active : PRODUCT_STATUS.hidden;

// Trạng thái tồn kho suy ra từ StockQuantity. Khoá khớp tham số stockStatus của API.
export const STOCK_STATUS = {
  in: { label: "Còn hàng", className: "bg-success/15 text-success" },
  low: { label: "Sắp hết", className: "bg-warning/15 text-warning" },
  out: { label: "Hết hàng", className: "bg-error/15 text-error" },
};

export function getStockKey(quantity) {
  if (quantity <= 0) return "out";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low";
  return "in";
}

export const getStockStatus = (quantity) => STOCK_STATUS[getStockKey(quantity)];
