using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using IronGyms.Api.Services.Payments;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IMemberMembershipService
{
    Task<MemberMembershipResponseDto> PurchaseAsync(Guid userId, PurchaseMembershipRequestDto dto);
    Task<List<MemberMembershipResponseDto>> GetMyMembershipsAsync(Guid userId);
    Task<List<MemberMembershipResponseDto>> GetAllAsync(MembershipStatus? status);
    Task<MemberMembershipResponseDto> GetByIdAsync(Guid id);
}

public class MemberMembershipService : IMemberMembershipService
{
    private readonly AppDbContext _db;
    private readonly IPayPalClient _payPalClient;

    public MemberMembershipService(AppDbContext db, IPayPalClient payPalClient)
    {
        _db = db;
        _payPalClient = payPalClient;
    }

    public async Task<MemberMembershipResponseDto> PurchaseAsync(Guid userId, PurchaseMembershipRequestDto dto)
    {
        var memberId = await ResolveMemberIdAsync(userId);

        var plan = await _db.MembershipPlans.FirstOrDefaultAsync(p => p.Id == dto.MembershipPlanId);
        if (plan == null || !plan.IsActive)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        // Ngày dưới đây chỉ là DỰ KIẾN để hiển thị khi đơn còn PendingPayment - tính bằng đúng hàm mà lúc kích hoạt
        // dùng (MembershipPeriodCalculator) nên member thấy ngay gói mới nối tiếp gói đang dùng, không chồng ngày.
        // Ngày thật vẫn được chốt lại lúc thanh toán thành công (PaymentService.ActivateMembershipAsync).
        var startDate = await MembershipPeriodCalculator.GetNextStartDateAsync(_db, memberId);
        var membershipId = Guid.NewGuid();

        // Gọi PayPal TRƯỚC khi lưu DB - nếu PayPal lỗi thì không tạo record rác nào cả.
        string? providerTransactionId = null;
        string? approvalUrl = null;

        if (dto.Method == PaymentMethod.PayPal)
        {
            var (orderId, url) = await _payPalClient.CreateOrderAsync(plan.Price, membershipId.ToString());
            providerTransactionId = orderId;
            approvalUrl = url;
        }

        var membership = new MemberMembership
        {
            Id = membershipId,
            MemberId = memberId,
            MembershipPlanId = plan.Id,
            StartDate = startDate,
            EndDate = startDate.AddDays(plan.DurationDays),
            Status = MembershipStatus.PendingPayment,
            Price = plan.Price, // snapshot giá tại thời điểm mua, không lấy giá plan hiện tại về sau
            PtSessionsTotal = plan.PtSessionCount // snapshot số buổi PT: admin sửa gói sau này không đổi quyền lợi người đã mua
        };

        var payment = new Payment
        {
            Id = Guid.NewGuid(),
            For = PaymentFor.Membership,
            MemberMembershipId = membership.Id,
            Amount = plan.Price,
            Method = dto.Method,
            Status = PaymentStatus.Pending,
            ProviderTransactionId = providerTransactionId
        };

        // Mỗi member chỉ giữ MỘT đơn chờ thanh toán: mua lại thì đơn chờ cũ bị thay thế (huỷ luôn giao dịch Pending
        // đi kèm, nên COD/PayPal của đơn cũ không còn xác nhận được nữa). Nếu không, mỗi lần bấm mua sẽ để lại một
        // đơn PendingPayment với ngày dự kiến chồng lên nhau trong lịch sử.
        var stalePending = await _db.MemberMemberships
            .Include(m => m.Payments)
            .Where(m => m.MemberId == memberId && m.Status == MembershipStatus.PendingPayment)
            .ToListAsync();

        foreach (var old in stalePending)
        {
            old.Status = MembershipStatus.Cancelled;
            foreach (var pendingPayment in old.Payments.Where(x => x.Status == PaymentStatus.Pending))
                pendingPayment.Status = PaymentStatus.Failed;
        }

        _db.MemberMemberships.Add(membership);
        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        var result = ToDto(membership, plan, payment, ptUsed: 0);
        result.PaypalApprovalUrl = approvalUrl;
        return result;
    }

    public async Task<List<MemberMembershipResponseDto>> GetMyMembershipsAsync(Guid userId)
    {
        var memberId = await ResolveMemberIdAsync(userId);

        var memberships = await _db.MemberMemberships
            .Include(m => m.MembershipPlan)
            .Include(m => m.Payments)
            .Where(m => m.MemberId == memberId)
            .OrderByDescending(m => m.CreatedAt)
            .ToListAsync();

        return await MapManyAsync(memberships);
    }

    public async Task<List<MemberMembershipResponseDto>> GetAllAsync(MembershipStatus? status)
    {
        var query = _db.MemberMemberships
            .Include(m => m.MembershipPlan)
            .Include(m => m.Payments)
            .AsQueryable();

        if (status.HasValue)
            query = query.Where(m => m.Status == status.Value);

        var memberships = await query.OrderByDescending(m => m.CreatedAt).ToListAsync();
        return await MapManyAsync(memberships);
    }

    public async Task<MemberMembershipResponseDto> GetByIdAsync(Guid id)
    {
        var membership = await _db.MemberMemberships
            .Include(m => m.MembershipPlan)
            .Include(m => m.Payments)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (membership == null)
            throw ApiException.NotFound("Không tìm thấy gói đã mua");

        return (await MapManyAsync(new List<MemberMembership> { membership }))[0];
    }

    // User.Id (từ JWT) khác với MemberDetail.ProfileId (khoá của MemberMembership.MemberId) -
    // phải đi qua Profile để map đúng, vì Profile.UserId là cầu nối duy nhất giữa 2 bên.
    private async Task<Guid> ResolveMemberIdAsync(Guid userId)
    {
        var memberDetail = await _db.MemberDetails
            .Include(md => md.Profile)
            .FirstOrDefaultAsync(md => md.Profile.UserId == userId);

        if (memberDetail == null)
            throw ApiException.Forbidden("Chỉ tài khoản Member mới thực hiện được hành động này");

        return memberDetail.ProfileId;
    }

    // Số buổi PT đã dùng = số buổi có Status != Cancelled (huỷ muộn và vắng mặt vẫn bị tính).
    private async Task<List<MemberMembershipResponseDto>> MapManyAsync(List<MemberMembership> memberships)
    {
        var ptIds = memberships.Where(m => m.PtSessionsTotal > 0).Select(m => m.Id).ToList();

        var used = new Dictionary<Guid, int>();
        if (ptIds.Count > 0)
        {
            used = await _db.TrainingSchedules
                .Where(s => ptIds.Contains(s.MemberMembershipId) && s.Status != ScheduleStatus.Cancelled)
                .GroupBy(s => s.MemberMembershipId)
                .Select(g => new { Id = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.Id, x => x.Count);
        }

        return memberships.Select(m => ToDtoFromLoaded(m, used.GetValueOrDefault(m.Id))).ToList();
    }

    private static MemberMembershipResponseDto ToDtoFromLoaded(MemberMembership m, int ptUsed)
    {
        var latestPayment = m.Payments.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
        return ToDto(m, m.MembershipPlan, latestPayment, ptUsed);
    }

    private static MemberMembershipResponseDto ToDto(MemberMembership m, MembershipPlan plan, Payment? payment, int ptUsed)
    {
        return new MemberMembershipResponseDto
        {
            Id = m.Id,
            MembershipPlanId = m.MembershipPlanId,
            MembershipPlanName = plan.Name,
            StartDate = m.StartDate,
            EndDate = m.EndDate,
            Status = m.Status,
            Price = m.Price,
            CreatedAt = m.CreatedAt,
            PtSessionsTotal = m.PtSessionsTotal,
            PtSessionsUsed = ptUsed,
            PtSessionsRemaining = Math.Max(0, m.PtSessionsTotal - ptUsed),
            Payment = payment == null ? null : new PaymentSummaryDto
            {
                Id = payment.Id,
                Amount = payment.Amount,
                Method = payment.Method,
                Status = payment.Status,
                PaidAt = payment.PaidAt
            }
        };
    }
}