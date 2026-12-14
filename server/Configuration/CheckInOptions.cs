namespace IronGyms.Api.Configuration;

// Bind từ appsettings.json (không bắt buộc - thiếu thì dùng giá trị mặc định bên dưới):
// "CheckIn": { "QrTokenLifetimeSeconds": 90, "DuplicateWindowMinutes": 5 }
public class CheckInOptions
{
    public const string SectionName = "CheckIn";

    // Thời gian sống của mã QR trên điện thoại hội viên (MemberDetail.QrTokenExpiresAt).
    public int QrTokenLifetimeSeconds { get; set; } = 90;

    // Quét/nhập lại cùng một hội viên trong khoảng này thì KHÔNG tạo lượt check-in mới.
    // Mã QR không bị huỷ sau khi quét, nên giữ khoảng này >= thời gian sống của QR (90 giây = 1,5 phút)
    // để ảnh chụp màn hình QR không dùng lại được để vào lần nữa.
    public int DuplicateWindowMinutes { get; set; } = 5;
}
