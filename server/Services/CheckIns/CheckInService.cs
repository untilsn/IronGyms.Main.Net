using System.Buffers.Text;
using System.Globalization;
using System.Security.Cryptography;
using IronGyms.Api.Configuration;
using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace IronGyms.Api.Services;

public interface ICheckInService
{
    // Member: tạo mã QR mới (huỷ mã cũ) - gọi mỗi lần mở trang check-in và khi mã sắp hết hạn.
    Task<QrTokenDto> IssueQrAsync(Guid userId);

    // Member: lịch sử các lượt vào phòng tập của CHÍNH MÌNH (phân trang, lọc ngày / hình thức).
    Task<PagedResultDto<MyCheckInItemDto>> GetMyHistoryAsync(Guid userId, MyCheckInQueryParameters q);

    // Member: số liệu tổng hợp cho đầu trang lịch sử.
    Task<MyCheckInSummaryDto> GetMySummaryAsync(Guid userId);

    // Staff/Admin: quét QR của hội viên.
    Task<ApiResult<CheckInResultDto>> ScanAsync(string token);

    // Staff/Admin: tìm hội viên rồi cho vào tay (memberId = Profile.Id của hội viên).
    Task<ApiResult<CheckInResultDto>> ManualAsync(Guid memberId, Guid staffUserId);
}

// Nghiệp vụ check-in nằm MỘT chỗ để quét QR và nhập tay chạy chung đúng một luật.
// Mọi "bây giờ / hôm nay" đều đi qua TimeProvider (đăng ký TimeProvider.System trong Program.cs;
// test thay bằng FakeTimeProvider) - không gọi DateTime.UtcNow trong file này.
public class CheckInService : ICheckInService
{
    private readonly AppDbContext _db;
    private readonly TimeProvider _time;
    private readonly CheckInOptions _options;

    public CheckInService(AppDbContext db, TimeProvider time, IOptions<CheckInOptions> options)
    {
        _db = db;
        _time = time;
        _options = options.Value;
    }

    public async Task<QrTokenDto> IssueQrAsync(Guid userId)
    {
        var member = await _db.MemberDetails.FirstOrDefaultAsync(d => d.Profile.UserId == userId)
            ?? throw ApiException.Forbidden("Chỉ hội viên (Member) mới có mã QR check-in");

        var now = Now();

        // 24 byte ngẫu nhiên từ CSPRNG (192 bit) -> không đoán được; Base64Url để nhét vào QR/URL không cần escape.
        member.QrToken = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(24));
        member.QrTokenExpiresAt = now.AddSeconds(_options.QrTokenLifetimeSeconds);
        await _db.SaveChangesAsync();

        return new QrTokenDto
        {
            Token = member.QrToken,
            ExpiresAt = member.QrTokenExpiresAt.Value,
            ExpiresInSeconds = _options.QrTokenLifetimeSeconds,
        };
    }

    public async Task<PagedResultDto<MyCheckInItemDto>> GetMyHistoryAsync(Guid userId, MyCheckInQueryParameters q)
    {
        var memberId = await ResolveMemberIdAsync(userId);

        if (q.From.HasValue && q.To.HasValue && q.From > q.To)
            throw ApiException.BadRequest("Ngày bắt đầu phải trước hoặc bằng ngày kết thúc");

        // Luôn khoá theo MemberId lấy từ JWT - không nhận memberId từ client nên không xem được lịch sử người khác.
        var query = _db.CheckIns.AsNoTracking().Where(c => c.MemberId == memberId);

        // Ngày lọc theo giờ VN, đổi sang UTC để so với DB; đầu cuối là nửa mở [from, to + 1 ngày).
        if (q.From.HasValue)
        {
            var fromUtc = VnTime.ToUtc(q.From.Value, TimeOnly.MinValue);
            query = query.Where(c => c.CheckedInAt >= fromUtc);
        }

        if (q.To.HasValue)
        {
            var toExclusiveUtc = VnTime.ToUtc(q.To.Value.AddDays(1), TimeOnly.MinValue);
            query = query.Where(c => c.CheckedInAt < toExclusiveUtc);
        }

        if (q.Method.HasValue)
            query = query.Where(c => c.Method == q.Method.Value);

        var totalCount = await query.CountAsync();

        // Mới nhất trước; ThenBy Id để phân trang ổn định khi hai lượt trùng giây.
        var items = await query
            .OrderByDescending(c => c.CheckedInAt).ThenBy(c => c.Id)
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(c => new MyCheckInItemDto
            {
                Id = c.Id,
                CheckedInAt = c.CheckedInAt,
                PlanName = c.MemberMembership != null ? c.MemberMembership.MembershipPlan.Name : null,
                Method = c.Method,
            })
            .ToListAsync();

        return new PagedResultDto<MyCheckInItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    public async Task<MyCheckInSummaryDto> GetMySummaryAsync(Guid userId)
    {
        var memberId = await ResolveMemberIdAsync(userId);

        var today = DateOnly.FromDateTime(VnTime.ToLocal(Now()));
        var monthStartUtc = VnTime.ToUtc(new DateOnly(today.Year, today.Month, 1), TimeOnly.MinValue);

        var mine = _db.CheckIns.AsNoTracking().Where(c => c.MemberId == memberId);

        var totalCount = await mine.CountAsync();

        var lastCheckInAt = await mine
            .OrderByDescending(c => c.CheckedInAt)
            .Select(c => (DateTime?)c.CheckedInAt)
            .FirstOrDefaultAsync();

        // Tối đa vài chục dòng/tháng nên đếm số ngày khác nhau (theo giờ VN) ngay trong bộ nhớ cho đơn giản.
        var thisMonth = await mine
            .Where(c => c.CheckedInAt >= monthStartUtc)
            .Select(c => c.CheckedInAt)
            .ToListAsync();

        return new MyCheckInSummaryDto
        {
            TotalCount = totalCount,
            ThisMonthCount = thisMonth.Count,
            ThisMonthDays = thisMonth.Select(t => DateOnly.FromDateTime(VnTime.ToLocal(t))).Distinct().Count(),
            LastCheckInAt = lastCheckInAt,
        };
    }

    public async Task<ApiResult<CheckInResultDto>> ScanAsync(string token)
    {
        token = token.Trim();

        var member = await _db.MemberDetails.AsNoTracking()
            .Include(d => d.Profile).ThenInclude(p => p.User)
            .FirstOrDefaultAsync(d => d.QrToken == token);

        if (member == null)
            throw ApiException.BadRequest("Mã QR không hợp lệ hoặc đã được làm mới, nhờ hội viên mở lại mã");

        var now = Now();
        if (member.QrTokenExpiresAt == null || member.QrTokenExpiresAt <= now)
            throw ApiException.BadRequest("Mã QR đã hết hạn, nhờ hội viên làm mới mã");

        return await CheckInAsync(member, CheckInMethod.QrCode, staffId: null, now);
    }

    public async Task<ApiResult<CheckInResultDto>> ManualAsync(Guid memberId, Guid staffUserId)
    {
        var member = await _db.MemberDetails.AsNoTracking()
            .Include(d => d.Profile).ThenInclude(p => p.User)
            .FirstOrDefaultAsync(d => d.ProfileId == memberId)
            ?? throw ApiException.NotFound("Không tìm thấy hội viên");

        // CheckIn.StaffId là FK tới StaffDetail: Admin không có StaffDetail nên Admin check-in tay thì StaffId = null.
        var staffId = await _db.StaffDetails.AsNoTracking()
            .Where(s => s.Profile.UserId == staffUserId)
            .Select(s => (Guid?)s.ProfileId)
            .FirstOrDefaultAsync();

        return await CheckInAsync(member, CheckInMethod.Manual, staffId, Now());
    }

    private async Task<ApiResult<CheckInResultDto>> CheckInAsync(
        MemberDetail member, CheckInMethod method, Guid? staffId, DateTime now)
    {
        var profile = member.Profile;
        var result = new CheckInResultDto
        {
            MemberId = profile.Id,
            MemberName = profile.FullName,
            MemberPhone = profile.PhoneNumber,
            MemberAvatarUrl = profile.AvatarUrl,
        };

        if (!profile.User.IsActive)
        {
            result.Outcome = CheckInOutcome.Denied;
            result.DenyReason = "AccountInactive";
            return Reply(result, "Tài khoản hội viên đang bị khoá, không thể cho vào");
        }

        // "Hôm nay" theo giờ VN, tính từ CÙNG một lần đọc đồng hồ với `now` để hai giá trị không lệch nhau ở nửa đêm.
        var today = DateOnly.FromDateTime(VnTime.ToLocal(now));

        var rows = await _db.MemberMemberships.AsNoTracking()
            .Where(m => m.MemberId == profile.Id)
            .Select(m => new { m.Id, PlanName = m.MembershipPlan.Name, m.StartDate, m.EndDate, m.Status })
            .ToListAsync();

        var access = MembershipAccess.Evaluate(
            rows.Select(r => new MembershipSnapshot(r.Id, r.PlanName, r.StartDate, r.EndDate, r.Status)),
            today);

        var plan = access.Membership;
        result.MembershipId = plan?.Id;
        result.PlanName = plan?.PlanName;
        result.PlanStartDate = plan?.StartDate;
        result.PlanEndDate = plan?.EndDate;

        if (!access.Allowed)
        {
            result.Outcome = CheckInOutcome.Denied;
            result.DenyReason = access.Phase;
            return Reply(result, DenyMessage(access));
        }

        result.DaysLeft = plan!.EndDate.DayNumber - today.DayNumber;

        // Chống quét trùng. Kiểm tra rồi mới ghi thì hai lượt quét ĐỒNG THỜI vẫn cùng thấy "chưa có" và cùng ghi,
        // mà khoảng thời gian không thể bắt bằng unique index -> khoá advisory theo hội viên đến hết transaction
        // để các lượt của CÙNG hội viên chạy lần lượt (hội viên khác không bị chặn).
        await using var tx = await _db.Database.BeginTransactionAsync();
        await _db.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended({profile.Id.ToString()}, 0::bigint))");

        var since = now - TimeSpan.FromMinutes(_options.DuplicateWindowMinutes);
        var recent = await _db.CheckIns.AsNoTracking()
            .Where(c => c.MemberId == profile.Id && c.CheckedInAt > since)
            .OrderByDescending(c => c.CheckedInAt)
            .Select(c => new { c.Id, c.CheckedInAt })
            .FirstOrDefaultAsync();

        if (recent != null)
        {
            result.Outcome = CheckInOutcome.AlreadyCheckedIn;
            result.CheckInId = recent.Id;
            result.CheckedInAt = recent.CheckedInAt;
            var at = VnTime.ToLocal(recent.CheckedInAt).ToString("HH:mm", CultureInfo.InvariantCulture);
            return Reply(result, $"{profile.FullName} vừa check-in lúc {at}, bỏ qua lượt quét trùng");
        }

        var checkIn = new CheckIn
        {
            MemberId = profile.Id,
            Method = method,
            StaffId = method == CheckInMethod.Manual ? staffId : null,
            MemberMembershipId = plan.Id,
            CheckedInAt = now, // ghi đè giá trị mặc định DateTime.UtcNow của model để test điều khiển được thời gian
        };
        _db.CheckIns.Add(checkIn);
        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        result.Outcome = CheckInOutcome.Admitted;
        result.CheckInId = checkIn.Id;
        result.CheckedInAt = checkIn.CheckedInAt;

        var left = result.DaysLeft == 0 ? "hết hạn hôm nay" : $"còn {result.DaysLeft} ngày";
        return Reply(result, $"Cho vào: {profile.FullName} - {plan.PlanName} ({left})");
    }

    private async Task<Guid> ResolveMemberIdAsync(Guid userId)
    {
        var memberId = await _db.MemberDetails.AsNoTracking()
            .Where(d => d.Profile.UserId == userId)
            .Select(d => (Guid?)d.ProfileId)
            .FirstOrDefaultAsync();

        return memberId ?? throw ApiException.Forbidden("Chỉ hội viên (Member) mới xem được lịch sử check-in");
    }

    private static string DenyMessage(MembershipAccessResult access)
    {
        var m = access.Membership;
        return access.Phase switch
        {
            "PendingPayment" => $"Gói {m!.PlanName} đang chờ thanh toán, xác nhận thu tiền tại quầy rồi cho vào",
            "Upcoming" => $"Gói {m!.PlanName} chỉ bắt đầu từ ngày {Date(m.StartDate)}",
            "Expired" => $"Gói {m!.PlanName} đã hết hạn ngày {Date(m.EndDate)}",
            _ => "Hội viên chưa có gói tập nào đang hoạt động",
        };
    }

    private static string Date(DateOnly d) => d.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture);

    private static ApiResult<CheckInResultDto> Reply(CheckInResultDto data, string message)
        => new() { Message = message, Data = data };

    // Luôn trả DateTime Kind = Utc (Npgsql timestamptz chỉ nhận Utc).
    private DateTime Now() => _time.GetUtcNow().UtcDateTime;
}
