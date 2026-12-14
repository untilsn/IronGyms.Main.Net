namespace IronGyms.Api.Models;

// Được tạo khi staff/máy quét quét QR hợp lệ của member (hoặc check-in tay).
public class CheckIn
{
    public Guid Id { get; set; }
    public Guid MemberId { get; set; } // FK -> MemberDetail.ProfileId
    public CheckInMethod Method { get; set; }

    // Chỉ có giá trị khi Method = Manual, để biết staff nào đã check-in hộ
    public Guid? StaffId { get; set; } // FK -> StaffDetail.ProfileId

    // Gói đã cho phép vào cửa lúc check-in (snapshot): cột "Gói tập" của lịch sử, và vẫn biết vào bằng gói nào
    // dù sau này hội viên gia hạn hay gói hết hạn. Null với lượt check-in tạo trước khi có cột này.
    public Guid? MemberMembershipId { get; set; } // FK -> MemberMembership.Id

    public DateTime CheckedInAt { get; set; } = DateTime.UtcNow;

    public MemberDetail Member { get; set; } = null!;
    public StaffDetail? Staff { get; set; }
    public MemberMembership? MemberMembership { get; set; }
}