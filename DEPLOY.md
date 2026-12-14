# Deploy IronGyms (GitHub + Render + Vercel)

Thứ tự: **Database -> Render (API) -> Vercel (client) -> cập nhật lại cấu hình**.

## 1. Database (PostgreSQL)
Connection string phải ở dạng Npgsql (không phải `postgresql://...`):

    Host=...;Port=5432;Database=...;Username=...;Password=...;SSL Mode=Require;Trust Server Certificate=true

## 2. Render - Web Service (server/)
- Runtime: **Docker**, Root Directory: `server`, Health Check Path: `/health`
- Environment variables (ASP.NET dùng `__` thay cho `:`, tương ứng key trong User Secrets):

| Biến | Ghi chú |
|---|---|
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | chuỗi Npgsql ở trên |
| `Jwt__SecretKey` | chuỗi ngẫu nhiên >= 32 ký tự |
| `Cloudinary__CloudName` / `__ApiKey` / `__ApiSecret` | |
| `PayPal__ClientId` / `PayPal__ClientSecret` | |
| `PayPal__BaseUrl` | sandbox: `https://api-m.sandbox.paypal.com` |
| `PayPal__ReturnUrl` | `https://<domain-vercel>/payment/success` |
| `PayPal__CancelUrl` | `https://<domain-vercel>/payment/cancel` |
| `Authentication__Google__ClientId` / `__ClientSecret` | |
| `Cors__AllowedOrigins__0` | `https://<domain-vercel>` |
| `Seed__AdminEmail` / `Seed__AdminPassword` | tạo Admin lần đầu, xong thì xoá password khỏi Render |

Migration tự chạy khi khởi động ở môi trường khác Development.

## 3. Vercel - client/
- Root Directory: `client` (Framework: Vite, dùng pnpm theo `pnpm-lock.yaml`)
- Sửa `client/vercel.json`: thay `IRONGYMS-API.onrender.com` bằng domain Render thật
- Environment Variables: `VITE_API_URL=/api`, `VITE_GOOGLE_CLIENT_ID=...`

## 4. Sau khi có domain
- Google Cloud Console: thêm `https://<domain-vercel>` vào Authorized JavaScript origins
- Render: cập nhật `Cors__AllowedOrigins__0`, `PayPal__ReturnUrl`, `PayPal__CancelUrl`

## Vì sao dùng rewrite `/api` thay vì gọi thẳng domain Render
Refresh token nằm trong cookie `SameSite=Lax`. Vercel và Render là hai site khác nhau nên cookie sẽ
không được gửi nếu client gọi thẳng sang Render. Rewrite làm browser coi API cùng origin với client.
