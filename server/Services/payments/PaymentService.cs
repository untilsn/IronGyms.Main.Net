using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using IronGyms.Api.Services.Payments;
using Microsoft.EntityFrameworkCore;


namespace IronGyms.Api.Services;

public interface IPaymentService
{
    Task<PaymentResponseDto> ConfirmCodPaymentAsync(Guid paymentId);
    Task<PaymentResponseDto> CapturePayPalPaymentAsync(Guid userId, Guid paymentId);

    // Tạo phiên PayPal mới cho khoản thanh toán đơn hàng còn Pending (thanh toán lại sau khi đóng/huỷ popup).
    Task<PayPalOrderResponseDto> CreatePayPalOrderAsync(Guid userId, Guid paymentId);
    Task<List<PaymentResponseDto>> GetAllAsync(PaymentStatus? status);

    Task<List<PaymentResponseDto>> GetMyMembershipPaymentsAsync(Guid userId, Guid membershipId);

    Task<PagedResultDto<OrderPaymentItemDto>> GetMyOrderPaymentsAsync(Guid userId, OrderPaymentQueryParameters q);

}

public class PaymentService : IPaymentService
{
    private readonly AppDbContext _db;
    private readonly IPayPalClient _payPalClient;

    public PaymentService(AppDbContext db, IPayPalClient payPalClient)
    {
        _db = db;
        _payPalClient = payPalClient;
    }

    public async Task<PaymentResponseDto> ConfirmCodPaymentAsync(Guid paymentId)
    {
        var payment = await _db.Payments
            .Include(p => p.MemberMembership)
            .Include(p => p.Order) // thêm dòng này - cần để cập nhật Order.Status ở nhánh For.Order
            .FirstOrDefaultAsync(p => p.Id == paymentId);

        if (payment == null)
            throw ApiException.NotFound("Không tìm thấy giao dịch thanh toán");

        if (payment.Method != PaymentMethod.Cod)
            throw ApiException.BadRequest("Chỉ xác nhận thủ công được cho phương thức COD");

        if (payment.Status != PaymentStatus.Pending)
            throw ApiException.BadRequest("Giao dịch này đã được xử lý trước đó");

        // Đơn đã huỷ (hàng đã hoàn lại kho) hoặc đã hoàn tất thì không còn gì để thu.
        if (payment.For == PaymentFor.Order && payment.Order != null)
        {
            if (payment.Order.Status == OrderStatus.Cancelled)
                throw ApiException.BadRequest("Đơn hàng đã bị huỷ, không thể xác nhận thanh toán");
            if (payment.Order.Status == OrderStatus.Completed)
                throw ApiException.BadRequest("Đơn hàng đã hoàn tất trước đó");
        }

        payment.Status = PaymentStatus.Success;
        payment.PaidAt = DateTime.UtcNow;

        switch (payment.For)
        {
            case PaymentFor.Membership when payment.MemberMembership != null:
                await ActivateMembershipAsync(payment.MemberMembership);
                break;

            case PaymentFor.Order when payment.Order != null:
                // COD gym bán tại quầy: Staff thu tiền mặt ngay lúc khách TỚI LẤY hàng,
                // nên xác nhận COD ở đây nghĩa là đơn đã hoàn tất luôn, không dừng ở Confirmed/Ready
                // như luồng COD "ship" thông thường - khớp với comment "bán tại chỗ, không cần ship"
                // đã có sẵn trong OrderStatus enum.
                payment.Order.Status = OrderStatus.Completed;
                payment.Order.UpdatedAt = DateTime.UtcNow;
                break;

            default:
                throw ApiException.BadRequest("Giao dịch không hợp lệ hoặc thiếu dữ liệu liên kết");
        }

        await _db.SaveChangesAsync();
        return MapToDto(payment);
    }

    public async Task<PaymentResponseDto> CapturePayPalPaymentAsync(Guid userId, Guid paymentId)
    {
        var payment = await LoadPayPalPaymentAsync(userId, paymentId);

        // Gọi lại khi đã thành công (bấm 2 lần, StrictMode chạy effect 2 lần, tải lại trang...) thì trả kết quả
        // hiện có thay vì báo lỗi - capture phải idempotent, và tuyệt đối không capture PayPal lần thứ hai.
        if (payment.Status == PaymentStatus.Success)
            return MapToDto(payment);

        if (payment.Status != PaymentStatus.Pending)
            throw ApiException.BadRequest("Giao dịch này đã được xử lý trước đó");

        if (string.IsNullOrEmpty(payment.ProviderTransactionId))
            throw ApiException.BadRequest("Giao dịch thiếu mã đơn PayPal");

        // Luôn capture theo mã PayPal đã lưu lúc tạo đơn (không nhận mã từ client), nên không thể
        // "xác nhận" một đơn PayPal khác hay đơn có số tiền khác.
        await _payPalClient.CaptureOrderAsync(payment.ProviderTransactionId);

        payment.Status = PaymentStatus.Success;
        payment.PaidAt = DateTime.UtcNow;

        if (payment.MemberMembership != null)
            await ActivateMembershipAsync(payment.MemberMembership);

        if (payment.Order != null && payment.Order.Status == OrderStatus.Pending)
        {
            // Tiền đã thu online nên đơn coi như đã được xác nhận: gym chỉ việc chuẩn bị hàng.
            // Đồng thời đơn rời Pending nên member không tự huỷ được nữa (huỷ đơn đã trả tiền cần hoàn tiền).
            payment.Order.Status = OrderStatus.Confirmed;
            payment.Order.UpdatedAt = DateTime.UtcNow;
        }

        await _db.SaveChangesAsync();
        return MapToDto(payment);
    }

    public async Task<PayPalOrderResponseDto> CreatePayPalOrderAsync(Guid userId, Guid paymentId)
    {
        var payment = await LoadPayPalPaymentAsync(userId, paymentId);

        if (payment.For != PaymentFor.Order || payment.Order == null)
            throw ApiException.BadRequest("Chỉ tạo lại được phiên thanh toán PayPal cho đơn hàng");

        if (payment.Status != PaymentStatus.Pending)
            throw ApiException.BadRequest("Giao dịch này đã được xử lý trước đó");

        if (payment.Order.Status == OrderStatus.Cancelled)
            throw ApiException.BadRequest("Đơn hàng đã bị huỷ, không thể thanh toán");

        // Mỗi lần thử là một đơn PayPal mới: đơn PayPal cũ chưa duyệt sẽ tự hết hạn, tránh dùng lại phiên đã lỗi/quá hạn.
        var (paypalOrderId, _) = await _payPalClient.CreateOrderAsync(payment.Amount, payment.Order.OrderCode);
        payment.ProviderTransactionId = paypalOrderId;
        await _db.SaveChangesAsync();

        return new PayPalOrderResponseDto { PaypalOrderId = paypalOrderId };
    }

    // Nạp giao dịch PayPal kèm chủ sở hữu và kiểm tra quyền - dùng chung cho capture và tạo lại phiên thanh toán.
    private async Task<Payment> LoadPayPalPaymentAsync(Guid userId, Guid paymentId)
    {
        var payment = await _db.Payments
            .Include(p => p.MemberMembership)
                .ThenInclude(m => m!.Member)
                    .ThenInclude(md => md.Profile)
            .Include(p => p.Order)
                .ThenInclude(o => o!.Member)
                    .ThenInclude(md => md.Profile)
            .FirstOrDefaultAsync(p => p.Id == paymentId);

        if (payment == null)
            throw ApiException.NotFound("Không tìm thấy giao dịch thanh toán");

        if (payment.Method != PaymentMethod.PayPal)
            throw ApiException.BadRequest("Giao dịch này không phải thanh toán PayPal");

        // Chỉ chính member sở hữu giao dịch mới được thao tác - tránh 1 member "xác nhận hộ" giao dịch người khác.
        var ownerUserId = payment.For == PaymentFor.Order
            ? payment.Order?.Member.Profile.UserId
            : payment.MemberMembership?.Member.Profile.UserId;

        if (ownerUserId != userId)
            throw ApiException.Forbidden("Bạn không có quyền xác nhận giao dịch này");

        return payment;
    }

    public async Task<List<PaymentResponseDto>> GetAllAsync(PaymentStatus? status)
    {
        var query = _db.Payments.AsQueryable();

        if (status.HasValue)
            query = query.Where(p => p.Status == status.Value);

        var payments = await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        return payments.Select(MapToDto).ToList();
    }


    public async Task<List<PaymentResponseDto>> GetMyMembershipPaymentsAsync(Guid userId, Guid membershipId)
    {
        var membership = await _db.MemberMemberships
            .Include(m => m.Member)
                .ThenInclude(md => md.Profile)
            .FirstOrDefaultAsync(m => m.Id == membershipId);

        // Gói của người khác cũng trả 404 thay vì 403, để không lộ việc gói đó có tồn tại.
        if (membership == null || membership.Member.Profile.UserId != userId)
            throw ApiException.NotFound("Không tìm thấy gói tập");

        var payments = await _db.Payments
            .Where(p => p.MemberMembershipId == membershipId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return payments.Select(MapToDto).ToList();
    }
    // Kích hoạt gói sau khi thanh toán THÀNH CÔNG: chốt NGÀY THẬT của gói.
    //
    // Ngày lúc tạo đơn chỉ là dự kiến. Ở đây tính lại theo gói đang dùng tại thời điểm thanh toán nên:
    //  - đang có gói Active còn hạn (hoặc đã xếp hàng) -> gói mới bắt đầu ngay sau khi gói đó hết hạn;
    //  - không có -> bắt đầu từ ngày thanh toán (COD xác nhận trễ vài ngày cũng không bị mất ngày chờ);
    //  - thanh toán theo thứ tự nào thì xếp hàng theo thứ tự đó, không phụ thuộc thứ tự tạo đơn.
    //
    // Gói được kích hoạt ở trạng thái Active ngay cả khi StartDate ở tương lai ("xếp hàng"): luồng đặt lịch PT
    // so slot với [StartDate, EndDate] nên vẫn đặt được buổi PT trong khoảng của gói đó.
    private async Task ActivateMembershipAsync(MemberMembership membership)
    {
        // Lúc tạo đơn EndDate = StartDate + DurationDays của gói, nên hiệu số chính là thời hạn gói.
        var durationDays = membership.EndDate.DayNumber - membership.StartDate.DayNumber;

        var start = await MembershipPeriodCalculator.GetNextStartDateAsync(
            _db, membership.MemberId, excludeMembershipId: membership.Id);

        membership.StartDate = start;
        membership.EndDate = start.AddDays(durationDays);
        membership.Status = MembershipStatus.Active;
    }

    public async Task<PagedResultDto<OrderPaymentItemDto>> GetMyOrderPaymentsAsync(
    Guid userId, OrderPaymentQueryParameters q)
    {
        // Chỉ lấy payment của đơn hàng thuộc chính member đang đăng nhập.
        var query = _db.Payments
            .AsNoTracking()
            .Where(p => p.For == PaymentFor.Order
                        && p.Order != null
                        && p.Order.Member.Profile.UserId == userId);

        if (q.Status.HasValue)
            query = query.Where(p => p.Status == q.Status.Value);

        query = query.OrderByDescending(p => p.CreatedAt);

        var totalCount = await query.CountAsync();

        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(p => new OrderPaymentItemDto
            {
                PaymentId = p.Id,
                OrderId = p.OrderId!.Value,
                OrderCode = p.Order!.OrderCode,
                OrderStatus = p.Order.Status,
                ItemCount = p.Order.Items.Sum(i => i.Quantity),
                Amount = p.Amount,
                Method = p.Method,
                Status = p.Status,
                PaidAt = p.PaidAt,
                CreatedAt = p.CreatedAt,
            })
            .ToListAsync();

        return new PagedResultDto<OrderPaymentItemDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    private static PaymentResponseDto MapToDto(Payment p) => new()
    {
        Id = p.Id,
        For = p.For,
        MemberMembershipId = p.MemberMembershipId,
        OrderId = p.OrderId,
        Amount = p.Amount,
        Method = p.Method,
        Status = p.Status,
        ProviderTransactionId = p.ProviderTransactionId,
        PaidAt = p.PaidAt,
        CreatedAt = p.CreatedAt
    };
}