import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminPlaceholder from "@/components/admin/AdminPlaceholder";

export default function AdminPaymentsPage() {
  return (
    <>
      <AdminPageHeader
        title="Thanh toán"
        description="Theo dõi giao dịch và xác nhận thanh toán tiền mặt tại quầy."
      />
      <AdminPlaceholder
        filters={["Tìm theo hội viên / mã giao dịch", "Trạng thái", "Phương thức", "Khoảng ngày"]}
        columns={["Ngày", "Hội viên", "Nội dung", "Số tiền", "Phương thức", "Trạng thái"]}
        features={[
          "Hàng đợi thanh toán tiền mặt đang chờ xác nhận",
          "Xác nhận đã nhận tiền - gói tập được kích hoạt và xếp ngày nối tiếp",
          "Lọc theo phương thức, trạng thái và khoảng ngày; xuất báo cáo",
        ]}
        endpoints={[
          { method: "GET", path: "/api/admin/payments" },
          { method: "PUT", path: "/api/admin/payments/{id}/confirm-cod" },
        ]}
      />
    </>
  );
}
