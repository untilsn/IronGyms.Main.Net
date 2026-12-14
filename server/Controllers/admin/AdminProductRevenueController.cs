using IronGyms.Api.DTOs;
using IronGyms.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace IronGyms.Api.Controllers.Admin;

// Doanh thu là số liệu nhạy cảm nên chỉ Admin xem được (giống plan-revenue).
[Route("api/admin/product-revenue")]
public class AdminProductRevenueController : AdminOnlyApiController
{
    private readonly IProductRevenueService _service;

    public AdminProductRevenueController(IProductRevenueService service)
    {
        _service = service;
    }

    // ?from=2026-10-01&to=2026-10-31 (giờ VN, gồm cả hai đầu). Bỏ trống = toàn thời gian.
    // Trả đủ mọi sản phẩm một lần - lọc, sắp xếp, phân trang làm ở trình duyệt như trang Doanh thu gói.
    [HttpGet]
    public async Task<IActionResult> GetOverview([FromQuery] ProductRevenueQueryParameters q)
        => Ok(await _service.GetOverviewAsync(q));

    [HttpGet("{productId:guid}")]
    public async Task<IActionResult> GetDetail(Guid productId, [FromQuery] ProductRevenueQueryParameters q)
        => Ok(await _service.GetDetailAsync(productId, q));

    // ?status=paid|pending|returned&page=&pageSize=  (kèm from/to)
    [HttpGet("{productId:guid}/sales")]
    public async Task<IActionResult> GetSales(Guid productId, [FromQuery] ProductSalesQueryParameters q)
        => Ok(await _service.GetSalesAsync(productId, q));
}
