// Một cặp "nhãn - giá trị" trong thẻ thông tin của trang chi tiết. Đặt trong <dl>.
// Giá trị rỗng hiện dấu gạch ngang; `hint` là dòng chú thích nhỏ bên dưới.
export default function AdminInfoItem({ label, children, hint, className }) {
  return (
    <div className={className}>
      <dt className="text-xs text-base-content/50">{label}</dt>
      <dd className="mt-1 text-sm font-medium break-words">
        {children || "—"}
      </dd>
      {hint && <p className="mt-1 text-xs text-base-content/40">{hint}</p>}
    </div>
  );
}
