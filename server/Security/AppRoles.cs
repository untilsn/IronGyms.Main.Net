namespace IronGyms.Api.Security;

// Một nơi duy nhất khai báo tên role - dùng trong [Authorize(Roles = ...)] thay cho chuỗi viết tay.
public static class AppRoles
{
    public const string Admin = "Admin";
    public const string Staff = "Staff";
    public const string Member = "Member";
    public const string Trainer = "Trainer";

    public const string AdminOrStaff = Admin + "," + Staff;
    public const string TrainerOrStaff = Trainer + "," + Admin + "," + Staff;
    public const string AnyAuthenticatedActor = Member + "," + Trainer + "," + Admin + "," + Staff;
}
