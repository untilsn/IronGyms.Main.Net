using IronGyms.Api.Data;
using IronGyms.Api.DTOs;
using IronGyms.Api.DTOs.Common;
using IronGyms.Api.Exceptions;
using IronGyms.Api.Models;
using IronGyms.Api.Services.Payments;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Services;

public interface IOrderService
{
    Task<OrderDetailDto> CheckoutAsync(Guid userId, CheckoutRequestDto dto);
    Task<PagedResultDto<OrderListItemDto>> GetMyOrdersAsync(Guid userId, OrderQueryParameters query);
    Task<OrderDetailDto> GetMyOrderByIdAsync(Guid userId, Guid orderId);
    Task<OrderDetailDto> CancelMyOrderAsync(Guid userId, Guid orderId);

    Task<PagedResultDto<OrderListItemDto>> GetAllAsync(OrderQueryParameters query);
    Task<OrderDetailDto> GetByIdAsync(Guid orderId);
    Task<OrderDetailDto> UpdateStatusAsync(Guid orderId, UpdateOrderStatusRequestDto dto);
    Task<AdminOrderSummaryDto> GetAdminSummaryAsync();
    // Admin xác nhận đã thu tiền COD thủ công: thanh toán Success và đơn hoàn tất.
    Task<OrderDetailDto> ConfirmCodPaymentAsync(Guid orderId);
}

public class OrderService : IOrderService
{
    private readonly AppDbContext _db;
    private readonly IPaymentService _payments;
    private readonly IPayPalClient _payPalClient;

    // Chỉ các bước chuyển hợp lệ - chặn vd từ Completed quay lại Pending,
    // hoặc nhảy thẳng Pending -> Completed bỏ qua Confirmed/Ready.
    private static readonly Dictionary<OrderStatus, OrderStatus[]> AllowedTransitions = new()
    {
        [OrderStatus.Pending] = new[] { OrderStatus.Confirmed, OrderStatus.Cancelled },
        [OrderStatus.Confirmed] = new[] { OrderStatus.Ready, OrderStatus.Cancelled },
        [OrderStatus.Ready] = new[] { OrderStatus.Completed, OrderStatus.Cancelled },
        [OrderStatus.Completed] = Array.Empty<OrderStatus>(),
        [OrderStatus.Cancelled] = Array.Empty<OrderStatus>(),
    };

    public OrderService(AppDbContext db, IPaymentService payments, IPayPalClient payPalClient)
    {
        _db = db;
        _payments = payments;
        _payPalClient = payPalClient;
    }

    public async Task<OrderDetailDto> CheckoutAsync(Guid userId, CheckoutRequestDto dto)
    {

        var memberId = await GetMemberIdAsync(userId);

        var isDelivery = dto.FulfillmentMethod == FulfillmentMethod.Delivery;
        if (isDelivery && (string.IsNullOrWhiteSpace(dto.AddressLine)
            || string.IsNullOrWhiteSpace(dto.Ward) || string.IsNullOrWhiteSpace(dto.Province)))
            throw ApiException.BadRequest("Vui lòng nhập đầy đủ địa chỉ giao hàng");

        var cart = await _db.Carts
            .Include(c => c.Items)
                .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.MemberId == memberId);

        if (cart == null || cart.Items.Count == 0)
            throw ApiException.BadRequest("Giỏ hàng đang trống");



        // Check tồn kho cho TẤT CẢ item trước khi tạo gì cả - tránh tạo order xong
        // mới phát hiện 1 món hết hàng, phải rollback nửa chừng.
        foreach (var item in cart.Items)
        {
            if (!item.Product.IsActive)
                throw ApiException.BadRequest($"Sản phẩm \"{item.Product.Name}\" không còn được bán");

            if (item.Quantity > item.Product.StockQuantity)
                throw ApiException.BadRequest(
                    $"Sản phẩm \"{item.Product.Name}\" chỉ còn {item.Product.StockQuantity} trong kho");
        }

        var orderCode = await GenerateOrderCodeAsync();
        var totalAmount = cart.Items.Sum(i => i.Product.Price * i.Quantity);

        // Gọi PayPal TRƯỚC khi sửa kho/lưu DB - PayPal lỗi thì không đụng tới đơn hàng, giỏ hàng hay tồn kho.
        string? paypalOrderId = null;
        if (dto.PaymentMethod == PaymentMethod.PayPal)
            (paypalOrderId, _) = await _payPalClient.CreateOrderAsync(totalAmount, orderCode);

        var order = new Order
        {
            Id = Guid.NewGuid(),
            MemberId = memberId,
            OrderCode = orderCode,
            Status = OrderStatus.Pending,
            TotalAmount = totalAmount,
            RecipientName = dto.RecipientName.Trim(),
            RecipientPhone = dto.RecipientPhone.Trim(),
            FulfillmentMethod = dto.FulfillmentMethod,
            // Pickup thì không lưu địa chỉ dù client có gửi kèm
            AddressLine = isDelivery ? dto.AddressLine!.Trim() : null,
            Ward = isDelivery ? dto.Ward!.Trim() : null,
            District = isDelivery ? dto.District!.Trim() : null,
            Province = isDelivery ? dto.Province!.Trim() : null,
            Note = dto.Note?.Trim(),
        };

        foreach (var item in cart.Items)
        {
            // Snapshot tên + giá tại thời điểm mua - đúng comment sẵn có trong OrderItem.cs,
            // vì Product.Name/Price có thể đổi sau này mà đơn hàng cũ phải giữ nguyên giá đã bán.
            order.Items.Add(new OrderItem
            {
                Id = Guid.NewGuid(),
                OrderId = order.Id,
                ProductId = item.ProductId,
                Product = item.Product,          // thêm dòng này
                ProductNameSnapshot = item.Product.Name,
                ProductImageUrlSnapshot = item.Product.ImageUrl,
                UnitPrice = item.Product.Price,
                Quantity = item.Quantity,
            });

            item.Product.StockQuantity -= item.Quantity;
        }

        var payment = new Payment
        {
            Id = Guid.NewGuid(),
            OrderId = order.Id,
            For = PaymentFor.Order,
            Method = dto.PaymentMethod,
            // COD: sẽ trả khi nhận hàng. PayPal: Pending cho tới khi khách duyệt trong popup và client gọi
            // PUT /payments/{id}/capture-paypal (PaymentService.CapturePayPalPaymentAsync).
            Status = PaymentStatus.Pending,
            Amount = totalAmount,
            ProviderTransactionId = paypalOrderId,
        };

        _db.Orders.Add(order);
        _db.Payments.Add(payment);
        _db.CartItems.RemoveRange(cart.Items); // checkout xong thì giỏ hàng trống

        // Tất cả thay đổi (order, items, payment, giảm stock, xoá cart items) nằm trong
        // CÙNG 1 SaveChangesAsync - EF Core gói chung thành 1 transaction tự động,
        // nếu bất kỳ bước nào lỗi thì toàn bộ rollback, không sợ tạo order nửa vời.
        await _db.SaveChangesAsync();

        var result = MapToDetailDto(order, payment: payment);
        result.PaypalOrderId = paypalOrderId;
        return result;
    }

    public async Task<PagedResultDto<OrderListItemDto>> GetMyOrdersAsync(Guid userId, OrderQueryParameters query)
    {
        var memberId = await GetMemberIdAsync(userId);
        return await QueryOrdersAsync(query, o => o.MemberId == memberId, includeMemberName: false);
    }

    public async Task<OrderDetailDto> GetMyOrderByIdAsync(Guid userId, Guid orderId)
    {
        var memberId = await GetMemberIdAsync(userId);

        var order = await _db.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)   // thêm dòng này
            .FirstOrDefaultAsync(o => o.Id == orderId && o.MemberId == memberId);

        if (order == null)
            throw ApiException.NotFound("Không tìm thấy đơn hàng");

        var payment = await _db.Payments
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.OrderId == order.Id);

        return MapToDetailDto(order, payment: payment);
    }

    public async Task<OrderDetailDto> CancelMyOrderAsync(Guid userId, Guid orderId)
    {
        var memberId = await GetMemberIdAsync(userId);

        var order = await _db.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.MemberId == memberId);

        if (order == null)
            throw ApiException.NotFound("Không tìm thấy đơn hàng");

        // Member chỉ tự huỷ được khi đơn còn Pending - đã Confirmed trở đi thì phải
        // liên hệ gym (gói hàng có thể đã chuẩn bị), không cho tự huỷ qua API.
        if (order.Status != OrderStatus.Pending)
            throw ApiException.BadRequest("Chỉ có thể huỷ đơn hàng khi đang ở trạng thái chờ xác nhận");

        await RestockAndCancelAsync(order);
        return MapToDetailDto(order);
    }

    public async Task<PagedResultDto<OrderListItemDto>> GetAllAsync(OrderQueryParameters query)
    {
        return await QueryOrdersAsync(query, _ => true, includeMemberName: true);
    }

    public async Task<OrderDetailDto> GetByIdAsync(Guid orderId)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
                .ThenInclude(i => i.Product)   // thêm dòng này
            .Include(o => o.Member)
                .ThenInclude(m => m.Profile) // TODO: xác nhận MemberDetail có navigation Profile
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null)
            throw ApiException.NotFound("Không tìm thấy đơn hàng");

        var payment = await _db.Payments
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.OrderId == order.Id);

        return MapToDetailDto(order, order.Member.Profile.FullName, payment);
    }

    public async Task<OrderDetailDto> UpdateStatusAsync(Guid orderId, UpdateOrderStatusRequestDto dto)
    {
        var order = await _db.Orders
            .Include(o => o.Items)
                .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == orderId);

        if (order == null)
            throw ApiException.NotFound("Không tìm thấy đơn hàng");

        var allowed = AllowedTransitions.GetValueOrDefault(order.Status, Array.Empty<OrderStatus>());
        if (!allowed.Contains(dto.Status))
            throw ApiException.BadRequest(
                $"Không thể chuyển đơn hàng từ \"{order.Status}\" sang \"{dto.Status}\"");

        if (dto.Status == OrderStatus.Cancelled)
        {
            await RestockAndCancelAsync(order);
        }
        else
        {
            // Đơn PayPal phải được khách thanh toán xong mới xác nhận (khi thanh toán thành công đơn tự chuyển
            // sang Confirmed). Nếu không, đơn sẽ kẹt: COD thì xác nhận thu tiền được, PayPal thì không.
            if (dto.Status == OrderStatus.Confirmed
                && await _db.Payments.AnyAsync(p => p.OrderId == orderId
                    && p.Method == PaymentMethod.PayPal && p.Status == PaymentStatus.Pending))
                throw ApiException.BadRequest("Đơn PayPal chưa được thanh toán, chưa thể xác nhận");

            // Đơn "Hoàn tất" nghĩa là hàng đã giao VÀ tiền đã thu. Chưa thu tiền thì phải đi qua
            // ConfirmCodPaymentAsync (vừa ghi nhận thanh toán vừa hoàn tất), tránh đơn xong mà không có doanh thu.
            if (dto.Status == OrderStatus.Completed
                && await _db.Payments.AnyAsync(p => p.OrderId == orderId && p.Status != PaymentStatus.Success))
                throw ApiException.BadRequest("Đơn chưa thu tiền, hãy dùng \"Xác nhận đã thu tiền COD\" để hoàn tất đơn");

            order.Status = dto.Status;
            order.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }

        return await GetByIdAsync(orderId);
    }

    public async Task<AdminOrderSummaryDto> GetAdminSummaryAsync()
    {
        var awaiting = _db.Payments.Where(p =>
            p.For == PaymentFor.Order
            && p.Status == PaymentStatus.Pending
            && p.Order!.Status != OrderStatus.Cancelled
            && p.Order.Status != OrderStatus.Completed);

        return new AdminOrderSummaryDto
        {
            Pending = await _db.Orders.CountAsync(o => o.Status == OrderStatus.Pending),
            Confirmed = await _db.Orders.CountAsync(o => o.Status == OrderStatus.Confirmed),
            Ready = await _db.Orders.CountAsync(o => o.Status == OrderStatus.Ready),
            AwaitingPaymentCount = await awaiting.CountAsync(),
            AwaitingPaymentAmount = await awaiting.SumAsync(p => (decimal?)p.Amount) ?? 0m,
        };
    }

    public async Task<OrderDetailDto> ConfirmCodPaymentAsync(Guid orderId)
    {
        var payment = await _db.Payments
            .FirstOrDefaultAsync(p => p.OrderId == orderId && p.For == PaymentFor.Order);

        if (payment == null)
            throw ApiException.NotFound("Không tìm thấy thanh toán của đơn hàng");

        // Toàn bộ kiểm tra (đúng COD, còn Pending, đơn chưa huỷ/hoàn tất) nằm ở PaymentService
        // để nút này và endpoint /admin/payments/{id}/confirm-cod cùng một luật.
        await _payments.ConfirmCodPaymentAsync(payment.Id);
        return await GetByIdAsync(orderId);
    }

    // Dùng chung cho cả Member tự huỷ lẫn Admin huỷ - hoàn lại tồn kho vì đơn không còn
    // hiệu lực, hàng coi như chưa bán ra.
    private async Task RestockAndCancelAsync(Order order)
    {
        // Cần Items kèm Product để cộng lại StockQuantity - nếu order truyền vào chưa
        // Include Product thì load bù ở đây (tránh trùng code Include ở mọi nơi gọi).
        if (order.Items.Any(i => i.Product == null))
        {
            await _db.Entry(order).Collection(o => o.Items).Query()
                .Include(i => i.Product)
                .LoadAsync();
        }

        foreach (var item in order.Items)
            item.Product.StockQuantity += item.Quantity;

        // Đơn huỷ thì khoản thu chưa nhận không còn hiệu lực, để không còn "chờ thu" mãi
        // và không ai xác nhận COD nhầm cho đơn đã huỷ.
        var pendingPayments = await _db.Payments
            .Where(p => p.OrderId == order.Id && p.Status == PaymentStatus.Pending)
            .ToListAsync();
        foreach (var p in pendingPayments)
            p.Status = PaymentStatus.Failed;

        order.Status = OrderStatus.Cancelled;
        order.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
    }

    private async Task<PagedResultDto<OrderListItemDto>> QueryOrdersAsync(
        OrderQueryParameters q, System.Linq.Expressions.Expression<Func<Order, bool>> filter, bool includeMemberName)
    {
        var query = _db.Orders.Include(o => o.Items).Include(o => o.Payments).Where(filter);

        if (includeMemberName)
            query = query.Include(o => o.Member).ThenInclude(m => m.Profile);

        if (q.Status.HasValue)
            query = query.Where(o => o.Status == q.Status.Value);

        if (q.Fulfillment.HasValue)
            query = query.Where(o => o.FulfillmentMethod == q.Fulfillment.Value);

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_");
            var pattern = $"%{s}%";
            query = query.Where(o =>
                EF.Functions.ILike(o.OrderCode, pattern) ||
                EF.Functions.ILike(o.RecipientName, pattern) ||
                EF.Functions.ILike(o.RecipientPhone, pattern) ||
                EF.Functions.ILike(o.Member.Profile.FullName, pattern));
        }

        // Khớp đúng định nghĩa "chờ thu" trong GetAdminSummaryAsync để số ở ô thống kê = số dòng khi lọc.
        query = q.Payment?.ToLowerInvariant() switch
        {
            "awaiting" => query.Where(o =>
                o.Status != OrderStatus.Cancelled && o.Status != OrderStatus.Completed
                && o.Payments.Any(p => p.Status == PaymentStatus.Pending)),
            "paid" => query.Where(o => o.Payments.Any(p => p.Status == PaymentStatus.Success)),
            _ => query,
        };

        if (q.From.HasValue)
            query = query.Where(o => o.CreatedAt >= q.From.Value.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc));
        if (q.To.HasValue)
            query = query.Where(o => o.CreatedAt < q.To.Value.AddDays(1).ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc));

        query = q.Sort switch
        {
            "oldest" => query.OrderBy(o => o.CreatedAt),
            "amount_desc" => query.OrderByDescending(o => o.TotalAmount),
            "amount_asc" => query.OrderBy(o => o.TotalAmount),
            _ => query.OrderByDescending(o => o.CreatedAt),
        };

        var totalCount = await query.CountAsync();

        var orders = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .ToListAsync();

        return new PagedResultDto<OrderListItemDto>
        {
            Items = orders.Select(o =>
            {
                var payment = o.Payments.OrderByDescending(p => p.CreatedAt).FirstOrDefault();
                return new OrderListItemDto
                {
                    Id = o.Id,
                    OrderCode = o.OrderCode,
                    Status = o.Status,
                    TotalAmount = o.TotalAmount,
                    ItemCount = o.Items.Sum(i => i.Quantity),
                    CreatedAt = o.CreatedAt,
                    RecipientName = o.RecipientName,
                    RecipientPhone = o.RecipientPhone,
                    FulfillmentMethod = o.FulfillmentMethod,
                    PaymentMethod = payment?.Method,
                    PaymentStatus = payment?.Status,
                    MemberName = includeMemberName ? o.Member.Profile.FullName : null,
                };
            }).ToList(),
            TotalCount = totalCount,
            Page = q.Page,
            PageSize = q.PageSize,
        };
    }

    // Mã dạng "ORD-20260904-0001" - đếm số đơn đã tạo trong ngày hôm nay rồi +1.
    // LƯU Ý: cách đếm này có race condition lý thuyết nếu 2 request tạo đơn CÙNG LÚC
    // trong cùng 1 mili-giây (hiếm với quy mô 1 gym nhỏ) - nếu cần tuyệt đối an toàn,
    // nên đổi sang SEQUENCE của PostgreSQL thay vì COUNT, báo mình nếu muốn làm chắc hơn.
    private async Task<string> GenerateOrderCodeAsync()
    {
        var today = DateTime.UtcNow.Date;
        var countToday = await _db.Orders.CountAsync(o => o.CreatedAt >= today && o.CreatedAt < today.AddDays(1));
        return $"ORD-{today:yyyyMMdd}-{(countToday + 1):D4}";
    }

    // Giống hệt logic trong CartService.GetMemberIdAsync - cân nhắc tách ra 1
    // IMemberContextService dùng chung nếu sau này có thêm feature nào khác cũng cần.
    private async Task<Guid> GetMemberIdAsync(Guid userId)
    {
        var profile = await _db.Profiles
            .Include(p => p.MemberDetail)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile?.MemberDetail == null)
            throw ApiException.Forbidden("Chỉ hội viên (Member) mới đặt hàng được");

        return profile.Id;
    }

    private static OrderDetailDto MapToDetailDto(Order order, string? memberName = null, Payment? payment = null) => new()
    {
        Id = order.Id,
        OrderCode = order.OrderCode,
        Status = order.Status,
        RecipientName = order.RecipientName,
        RecipientPhone = order.RecipientPhone,
        FulfillmentMethod = order.FulfillmentMethod,
        AddressLine = order.AddressLine,
        Ward = order.Ward,
        District = order.District,
        Province = order.Province,
        Note = order.Note,
        TotalAmount = order.TotalAmount,
        Items = order.Items.Select(i => new OrderItemResponseDto
        {
            ProductId = i.ProductId,
            ProductName = i.ProductNameSnapshot,
            ProductImageUrl = i.ProductImageUrlSnapshot ?? i.Product?.ImageUrl,
            UnitPrice = i.UnitPrice,
            Quantity = i.Quantity,
            Subtotal = i.Subtotal,
        }).ToList(),
        PaymentMethod = payment?.Method,
        PaymentStatus = payment?.Status,
        PaymentId = payment?.Id,
        PaidAt = payment?.PaidAt,
        MemberId = order.MemberId,
        CreatedAt = order.CreatedAt,
        UpdatedAt = order.UpdatedAt,
        MemberName = memberName,
    };
}