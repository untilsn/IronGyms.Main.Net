using IronGyms.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace IronGyms.Api.Data;

public static partial class DbSeeder // "partial" nếu class đã tồn tại ở file khác cùng tên - đổi lại "class" thường nếu không cần partial
{
    private const string ImageBasePath = "/seed-images/products";

    public static async Task SeedProductsAsync(AppDbContext db)
    {
        // Chỉ seed 1 lần - tránh tạo trùng mỗi lần restart app lúc dev
        // (đúng kiểu check đã dùng ở SeedMembersAsync).
        if (await db.Products.AnyAsync())
            return;

        // Lấy Id thật theo Name thay vì hardcode GUID - vì GUID danh mục khác nhau
        // giữa các môi trường (dev máy bạn, dev máy khác, CI...), còn Name thì ổn định.
        var categoryIdByName = await db.ProductCategories
            .ToDictionaryAsync(c => c.Name, c => c.Id);

        Guid CategoryId(string name) => categoryIdByName.TryGetValue(name, out var id)
            ? id
            : throw new InvalidOperationException($"Chưa seed category '{name}' - seed ProductCategories trước Products.");

        var equipmentId = CategoryId("Dụng cụ tập luyện");
        var accessoryId = CategoryId("phụ kiện");
        var supplementId = CategoryId("Thực phẩm bổ sung");
        var apparelId = CategoryId("Trang phục");

        var products = new List<Product>
        {
            // ---------- Dụng cụ tập luyện ----------
            NewProduct(equipmentId, "Bộ tạ tay đa năng 3 cặp", "Bộ 3 cặp tạ tay kèm 1 tạ ấm, phù hợp tập tại nhà hoặc phòng gym.", 890_000, 25, "dung_cu", 1),
            NewProduct(equipmentId, "Tạ ấm Kettlebell", "Tạ ấm cầm chắc tay, dùng cho các bài swing, squat, tập sức bền toàn thân.", 450_000, 30, "dung_cu", 2),
            NewProduct(equipmentId, "Tạ tay điều chỉnh mức tạ", "Tạ tay có thể thay đổi mức tạ nhanh chóng, tiết kiệm không gian so với bộ tạ rời.", 2_490_000, 15, "dung_cu", 3),
            NewProduct(equipmentId, "Ghế tập lưng hông (Hyperextension)", "Hỗ trợ các bài tập lưng dưới, mông, gân kheo đúng kỹ thuật.", 1_690_000, 8, "dung_cu", 4),
            NewProduct(equipmentId, "Giàn cáp tập đa năng", "Hệ thống ròng rọc cáp, tập được nhiều nhóm cơ trên cùng một giàn.", 8_900_000, 3, "dung_cu", 5),
            NewProduct(equipmentId, "Máy tập đùi trong/ngoài", "Máy chuyên biệt cho nhóm cơ đùi trong và đùi ngoài.", 5_200_000, 4, "dung_cu", 6),
            NewProduct(equipmentId, "Ghế tập gym đa năng gấp gọn", "Ghế phẳng/nghiêng đa góc, gấp gọn tiện di chuyển và cất giữ.", 1_250_000, 12, "dung_cu", 7),
            NewProduct(equipmentId, "Giàn Squat Rack kèm thanh đòn", "Giàn squat chắc chắn, kèm móc treo đòn tạ an toàn.", 6_500_000, 5, "dung_cu", 8),
            NewProduct(equipmentId, "Ghế tập bụng nghiêng (Ab Bench)", "Ghế dốc chuyên tập cơ bụng, hỗ trợ nhiều mức độ khó.", 980_000, 10, "dung_cu", 9),
            NewProduct(equipmentId, "Bộ tạ đĩa đa năng", "Bộ tạ đĩa kèm thanh đòn, dễ tăng giảm mức tạ theo nhu cầu.", 1_150_000, 18, "dung_cu", 10),

            // ---------- phụ kiện ----------
            NewProduct(accessoryId, "Giày tập gym phối màu vàng", "Đế bám tốt, form ôm chân, phù hợp tập tạ và cardio.", 690_000, 20, "phu_kien", 1),
            NewProduct(accessoryId, "Giày thể thao đa năng", "Thiết kế nhẹ, thoáng khí, dùng được cho chạy bộ lẫn tập gym.", 750_000, 22, "phu_kien", 2),
            NewProduct(accessoryId, "Dây nhảy thể thao", "Dây nhảy tốc độ, tay cầm chống trượt, điều chỉnh độ dài dễ dàng.", 120_000, 50, "phu_kien", 3),
            NewProduct(accessoryId, "Balo thể thao họa tiết", "Balo nhẹ, nhiều ngăn, phù hợp mang đồ tập hằng ngày.", 350_000, 15, "phu_kien", 4),
            NewProduct(accessoryId, "Giày chạy bộ phối xanh", "Đệm êm, hỗ trợ tốt cho các bài chạy dài.", 820_000, 18, "phu_kien", 5),
            NewProduct(accessoryId, "Giày thể thao phối đỏ", "Thiết kế năng động, phù hợp tập luyện cường độ cao.", 680_000, 16, "phu_kien", 6),
            NewProduct(accessoryId, "Bộ dụng cụ tập tại nhà (step, tạ, khăn)", "Combo cơ bản cho người mới bắt đầu tập tại nhà.", 590_000, 12, "phu_kien", 7),
            NewProduct(accessoryId, "Bộ bóng tập + thảm yoga", "Bóng gym kèm thảm tập, phù hợp các bài giãn cơ và cân bằng.", 480_000, 14, "phu_kien", 8),
            NewProduct(accessoryId, "Bóng đá tập luyện Adidas", "Bóng size tiêu chuẩn, phù hợp tập luyện và thi đấu phong trào.", 420_000, 10, "phu_kien", 9),
            NewProduct(accessoryId, "Thảm yoga cuộn đa màu", "Thảm êm, chống trượt, nhiều màu lựa chọn.", 290_000, 25, "phu_kien", 10),

            // ---------- Thực phẩm bổ sung ----------
            NewProduct(supplementId, "Whey Protein 100% - Xanh lá", "Đạm whey nguyên chất, hỗ trợ phục hồi và phát triển cơ bắp.", 1_050_000, 20, "thuc_pham", 1),
            NewProduct(supplementId, "Whey Protein 100% - Xanh ngọc", "Phiên bản hương vị khác của dòng Whey Protein 100%.", 1_050_000, 20, "thuc_pham", 2),
            NewProduct(supplementId, "Whey Protein 100% - Phối màu", "Đạm whey chất lượng cao, phù hợp sau buổi tập nặng.", 1_050_000, 20, "thuc_pham", 3),
            NewProduct(supplementId, "W Protein - Dòng cao cấp", "Protein cô lập, ít đường, phù hợp người cần kiểm soát calories.", 1_390_000, 10, "thuc_pham", 4),
            NewProduct(supplementId, "Protein kèm bình lắc", "Combo tiện lợi gồm hộp protein và bình lắc đi kèm.", 1_190_000, 12, "thuc_pham", 5),
            NewProduct(supplementId, "Protein 2 hộp (lớn & nhỏ)", "Bộ 2 hộp protein tiện mang theo khi đi tập hoặc đi xa.", 1_690_000, 8, "thuc_pham", 6),
            NewProduct(supplementId, "Quest Protein Cookie - Hộp đôi", "Bánh quy giàu đạm, ít đường, tiện ăn nhẹ sau tập.", 350_000, 15, "thuc_pham", 7),
            NewProduct(supplementId, "Quest Protein Cookie - Socola đậu phộng", "Bánh quy protein vị socola đậu phộng, 15g đạm/chiếc.", 55_000, 40, "thuc_pham", 8),
            NewProduct(supplementId, "Quest Protein Bar - Bơ đậu phộng", "Thanh protein 20g đạm, tiện lợi mang theo.", 65_000, 35, "thuc_pham", 9),
            NewProduct(supplementId, "Quest Protein Bar - Bánh sinh nhật", "Thanh protein hương vị bánh sinh nhật, 20g đạm.", 65_000, 35, "thuc_pham", 10),
            NewProduct(supplementId, "Quest Protein Bar - S'mores", "Thanh protein vị S'mores, 21g đạm, phù hợp bữa phụ.", 65_000, 35, "thuc_pham", 11),

            // ---------- Trang phục ----------
            NewProduct(apparelId, "Áo thun dài tay nam", "Chất liệu co giãn, thấm hút mồ hôi, phù hợp tập luyện cường độ cao.", 390_000, 20, "trang_phuc", 1),
            NewProduct(apparelId, "Áo bra tập nữ họa tiết", "Form ôm vừa vặn, nâng đỡ tốt cho các bài tập cường độ trung bình.", 290_000, 18, "trang_phuc", 2),
            NewProduct(apparelId, "Áo dài tay nữ phối màu", "Thiết kế thể thao hiện đại, co giãn 4 chiều.", 420_000, 15, "trang_phuc", 3),
            NewProduct(apparelId, "Áo bra nữ phối đỏ", "Chất liệu nhẹ, thoáng khí, phù hợp tập yoga và cardio.", 270_000, 16, "trang_phuc", 4),
            NewProduct(apparelId, "Áo hoodie nữ màu xám", "Form rộng rãi, giữ ấm nhẹ, phù hợp mặc trước/sau buổi tập.", 450_000, 12, "trang_phuc", 5),
            NewProduct(apparelId, "Áo thun nam màu đen", "Form ôm dáng, chất liệu thoáng khí cho buổi tập nặng.", 350_000, 22, "trang_phuc", 6),
            NewProduct(apparelId, "Áo thun nam ngắn tay thể thao", "Thiết kế năng động, thấm hút mồ hôi tốt.", 320_000, 20, "trang_phuc", 7),
            NewProduct(apparelId, "Áo khoác lông nam", "Giữ ấm tốt, phù hợp mặc ngoài trời lúc khởi động mùa lạnh.", 690_000, 10, "trang_phuc", 8),
            NewProduct(apparelId, "Áo khoác gió nam", "Cản gió nhẹ, form slim-fit, phù hợp mặc thường ngày lẫn tập luyện.", 590_000, 14, "trang_phuc", 9),
        };

        db.Products.AddRange(products);
        await db.SaveChangesAsync();
    }

    private static Product NewProduct(
        Guid categoryId, string name, string description, decimal price, int stock,
        string folder, int index)
    {
        return new Product
        {
            Id = Guid.NewGuid(),
            CategoryId = categoryId,
            Name = name,
            Description = description,
            Price = price,
            StockQuantity = stock,
            // Tên file thật có dạng "phu_kien (1).webp" (khoảng trắng + ngoặc đơn bao số),
            // không phải "phu_kien-1.webp" - khoảng trắng trong URL phải encode thành %20,
            // nếu không trình duyệt/HttpClient có thể hiểu sai đường dẫn (cắt tại khoảng trắng).
            ImageUrl = $"{ImageBasePath}/{folder}/{Uri.EscapeDataString(folder)}%20({index}).webp",
            ImagePublicId = null,
            IsActive = true,
        };
    }
}