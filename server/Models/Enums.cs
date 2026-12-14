namespace IronGyms.Api.Models;

public enum UserRole
{
    Member,
    Trainer,
    Staff,
    Admin
}

public enum Gender
{
    Male,
    Female,
    Other
}

public enum MembershipStatus
{
    Active,
    Expired,
    Cancelled,
    // Thêm ở CUỐI enum, không chen vào giữa - tránh đổi giá trị số nguyên của các trạng thái
    // đã tồn tại (EF Core lưu enum dạng int mặc định, chen vào giữa sẽ làm sai lệch data cũ).
    PendingPayment
}

public enum CheckInMethod
{
    QrCode,
    Manual
}

public enum PaymentMethod
{
    Cod,
    PayPal
}

public enum PaymentStatus
{
    Pending,
    Success,
    Failed,
    Refunded
}

// Payment dùng chung cho 2 mục đích: mua gói tập hoặc mua đồ trong shop
public enum PaymentFor
{
    Membership,
    Order
}

public enum OrderStatus
{
    Pending,
    Confirmed,
    Ready,      // sẵn sàng lấy tại quầy, gym bán tại chỗ nên không cần trạng thái ship
    Completed,
    Cancelled
}

public enum FulfillmentMethod
{
    Pickup,   // lấy tại quầy
    Delivery  // giao tận nơi
}

// Trạng thái buổi tập PT. EF lưu dạng int và partial unique index của TrainingSchedule đang dựa vào
// giá trị số (Cancelled = 2, LateCancelled = 3 nhả slot) -> KHÔNG đổi thứ tự/giá trị các phần tử,
// chỉ thêm mới ở CUỐI.
public enum ScheduleStatus
{
    Booked,         // 0 - đã đặt, chưa tập
    Completed,      // 1 - đã tập xong (trừ buổi)
    Cancelled,      // 2 - huỷ sớm, hoàn buổi, nhả slot
    LateCancelled,  // 3 - huỷ muộn, mất buổi, nhả slot
    NoShow          // 4 - vắng mặt, mất buổi, giữ slot
}

// Cách tài khoản đăng nhập - KHÔNG lưu DB, suy ra từ User.GoogleId. Chỉ dùng trong response
// (vd client ẩn form đổi mật khẩu với tài khoản Google).
public enum AuthProvider
{
    Local,
    Google
}
