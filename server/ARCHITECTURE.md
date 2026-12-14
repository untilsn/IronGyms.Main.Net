# Cấu trúc backend IronGyms.Api

## Quy tắc chính
- **Controller chia theo người gọi**: `Admin/`, `Client/` (công khai + Member), `Trainer/`.
- **Service chia theo nghiệp vụ**, dùng chung cho mọi người gọi. Một quy tắc nghiệp vụ chỉ nằm một chỗ
  (vd hoàn tồn kho khi huỷ đơn, kích hoạt gói sau thanh toán).
- Chỉ tách `Admin...Service` riêng khi phía admin có mô hình truy vấn khác hẳn
  (tìm kiếm, lọc, sắp xếp, phân trang) như `AdminMemberService` và `AdminTrainerService` (khác `TrainerService`: chỉ phục vụ danh sách công khai cho hội viên).
- Quy ước tên method: có `userId` + tiền tố `My` = tự phục vụ (`GetMyOrdersAsync`);
  không có `userId` = quản trị (`GetAllAsync`).
- Role khai báo trong `Security/AppRoles.cs`. Controller admin kế thừa
  `StaffApiController` (Admin + Staff) hoặc `AdminOnlyApiController` (chỉ Admin).
- Namespace của `Services` và `DTOs` giữ phẳng (`IronGyms.Api.Services`, `IronGyms.Api.DTOs`);
  thư mục chỉ để gom nhóm. Controller thì namespace theo thư mục.

## Phân quyền khu admin
- Chỉ Admin: members, membership-plans, plan-revenue, trainers, maintenance
- Admin + Staff: memberships, orders, payments, products, product-categories, schedules, checkins
