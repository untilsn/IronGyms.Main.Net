# Cấu trúc client IronGyms

## Nguyên tắc
Thư mục `pages/` chia theo **ai dùng trang đó**, giống cách backend chia controller:

| Thư mục | Đối tượng | Ghi chú |
|---|---|---|
| `pages/public/` | Ai cũng xem | home, about, programs, trainers (giới thiệu), pricing, contact, shop |
| `pages/account/` | Member + Trainer | tổng quan (`dashboard`), hồ sơ (`profile`) |
| `pages/member/` | Chỉ Member | membership, schedule, orders, cart, checkout |
| `pages/trainer/` | Chỉ Trainer | schedule (lịch dạy), availability (giờ rảnh) |
| `pages/admin/` | Admin + Staff | khu quản trị |
| `pages/auth/` | Khách | đăng nhập, đăng ký |

## Layout
- `layouts/site/` - khung website (navbar + footer) cho trang công khai, luồng mua sắm và khu tài khoản.
- `layouts/account/` - khung `/dashboard` (sidebar + tab mobile) cho Member và Trainer.
  **`accountNav.js` là nguồn duy nhất của menu tài khoản** (sidebar, tab mobile, dropdown navbar).
- `layouts/admin/`, `layouts/auth/`.

## Router
- `router/SiteRoutes.jsx` ghép: `routes/publicRoutes`, `routes/memberRoutes`, `routes/accountRoutes`.
- `router/AdminRoutes.jsx` cho khu quản trị.
- `router/guards/` chứa `ProtectedRoute`, `PublicOnlyRoute`, `AdminRoleRoute`.

| Nhóm | Bảo vệ | Route |
|---|---|---|
| Công khai | không | `/`, `/about`, `/programs`, `/trainers`, `/pricing`, `/contact`, `/shop`, `/shop/:id` |
| Mua sắm Member | Member | `/cart`, `/checkout`, `/orders/:id/success`, `/checkout/membership/:planId`, `/checkout/membership-success`, `/payment/success`, `/payment/cancel` |
| Tài khoản chung | Member + Trainer | `/dashboard`, `/dashboard/profile` |
| Chỉ Member | Member | `/dashboard/membership`, `/dashboard/schedule(/book)`, `/dashboard/orders(/:id)` |
| Chỉ Trainer | Trainer | `/dashboard/trainer/schedule`, `/dashboard/trainer/availability` |
| Đăng nhập admin | Khách (Admin/Staff đã đăng nhập bị đẩy vào `/admin`) | `/admin/login` |
| Khu quản trị | Admin + Staff (một số trang chỉ Admin) | `/admin/*` |

## Đăng nhập (hai cửa)
| Cửa | Trang | API | Cookie refresh (httpOnly) | Ai đăng nhập được |
|---|---|---|---|---|
| client | `/login` | `/api/auth/*` | `refreshToken` (Path `/api/auth`) | Member, Trainer (Admin/Staff cũng đăng nhập được) |
| admin | `/admin/login` | `/api/admin/auth/*` | `adminRefreshToken` (Path `/api/admin/auth`) | Chỉ Admin, Staff (role khác bị 403) |

- `useAuthStore.area` (`"client"` | `"admin"`) ghi lại phiên đăng nhập qua cửa nào. Refresh token và logout **phải đi đúng cửa**
  vì cookie của hai cửa tách biệt: `axiosClient` (tự refresh khi hết hạn token) và `useLogout` đều đọc `area`.
- `utils/refreshSession.js` khôi phục phiên lúc F5: ở `/admin/*` thử cửa admin trước, không có thì thử cửa client
  (admin đăng nhập qua `/login` chung vẫn không bị văng). `area` không persist, luôn xác định lại ở bootstrap.
- `ProtectedRoute` nhận `loginPath` (khu admin dùng `/admin/login`). Đăng nhập xong quay lại trang đang vào dở
  (`utils/authRedirect.js`, chỉ trong `/admin/*`).
- Không có Google, đăng ký hay tài khoản demo ở `/admin/login`: tài khoản Staff/Admin do Admin cấp.

### Thanh toán PayPal cho đơn hàng (popup)
- Ở `/checkout`, chọn PayPal thì nút thanh toán là `PayPalPayButton` (SDK v6 `@paypal/react-paypal-js/sdk-v6`, `presentationMode: "popup"`),
  nằm trong `PayPalSdkProvider` (nạp SDK theo `GET /payments/paypal/config`, nên clientId/môi trường chỉ cấu hình ở backend).
- Bấm nút: validate form (đồng bộ) -> `POST /orders/checkout` với `paymentMethod: "PayPal"` tạo đơn + giữ tồn kho + tạo đơn PayPal,
  trả `paypalOrderId` cho popup -> khách duyệt -> `PUT /payments/{id}/capture-paypal` -> đơn chuyển "Đã xác nhận".
- Đóng popup/lỗi giữa chừng: đơn vẫn được giữ (chờ thanh toán), `PayPalPayNowCard` ở chi tiết đơn cho thanh toán lại
  (`POST /payments/{id}/paypal-order` tạo phiên PayPal mới) hoặc huỷ đơn để hoàn kho.
- Giá hệ thống là VND, PayPal tính USD: backend quy đổi theo `PayPal:VndToUsdRate`.
- `PayPalSandboxHint` hiện tài khoản người mua sandbox dùng chung (có nút copy). Backend chỉ trả tài khoản này khi `PayPal:BaseUrl` là sandbox.

### Đăng nhập Google (chỉ Member)
- Nút Google (`components/ui/GoogleButton.jsx`) có ở `/login` và `/register`, dùng popup của `@react-oauth/google` (flow `auth-code`).
  `GoogleOAuthProvider` đặt trong `AuthLayout`, `VITE_GOOGLE_CLIENT_ID` lấy từ `.env`.
- Popup trả `code` -> `POST /api/auth/google` (`useGoogleAuth`) -> backend trả access token + cookie refresh như `/login`,
  sau đó quay lại trang đang vào dở (`location.state.from`) hoặc về trang chủ `/`.
- Backend chỉ tạo/đăng nhập Member. Email đã có tài khoản mật khẩu, tài khoản Trainer/Staff/Admin hoặc tài khoản bị khoá đều bị từ chối.
  Ngược lại, tài khoản tạo bằng Google không đăng nhập được bằng mật khẩu.
- `GET /profile/me` trả `authProvider` (`"Local"` | `"Google"`): với `"Google"`, trang hồ sơ ẩn form đổi mật khẩu.

## Quy ước
- Luồng API: `api/xxxApi.js` -> `hooks/useXxx.js` -> trang. API admin nằm trong `api/admin/`, hook admin trong `hooks/admin/`.
- Nhãn và màu trạng thái dùng chung ở `utils/*Status.js`.
- Thêm trang mới: tạo trang đúng thư mục theo bảng trên, thêm route vào file `routes/*` tương ứng,
  và (nếu là trang trong `/dashboard`) thêm mục vào `layouts/account/accountNav.js`.

## PayPal (mua gói tập)
1. `MembershipCheckoutPage` gọi `POST /memberships/purchase` với `{ membershipPlanId, method }`.
2. Nếu `method = "PayPal"`: lưu `paymentId` + thông tin gói vào `sessionStorage` (`utils/pendingPayPal.js`),
   rồi chuyển sang `data.paypalApprovalUrl`.
3. PayPal redirect về `/payment/success` (`PayPalReturnPage`): gọi `PUT /payments/{id}/capture-paypal`,
   thành công thì sang `/checkout/membership-success`. Nếu khách huỷ: `/payment/cancel`.
   Hai URL này phải khớp `ReturnUrl` / `CancelUrl` trong `appsettings` của backend.

## Chưa làm
- Lịch sử check-in của Member (`/dashboard/checkin/history`): backend chưa có `GET /checkins/mine`. Mục menu đang `enabled: false` trong `accountNav.js`.
- Trang admin hội viên chỉ mới có phần danh sách/chi tiết, tạo hội viên cần `CreateAsync` ở backend.
