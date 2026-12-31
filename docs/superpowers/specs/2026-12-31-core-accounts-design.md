# Module tài khoản trong `cores`, và vàng bạc là app đầu tiên dùng

Trạng thái: **chờ duyệt**. Ngày 31/12/2026.

## Mục đích

Ba project (cert, learning-system, vàng bạc) đang hoặc sắp tự viết đăng nhập riêng. Phần này chuyển vào `cores` để viết
và sửa một lần. Vàng bạc cần ngay, vì đăng nhập cũ phụ thuộc Supabase và một backend FastAPI không còn trong repo.

## Phạm vi đợt này

**Có:** đăng nhập/đăng ký bằng Google, phiên đăng nhập, đăng xuất, khóa tài khoản; vàng bạc bỏ hẳn Supabase; hồ sơ, giao
dịch và lãi/lỗ của khách lưu trong PostgreSQL của vàng bạc.

**Không:** mật khẩu, Facebook, GitHub, Zalo, xác nhận email, OTP số điện thoại; chuyển learning và cert; sửa đăng nhập
admin; deploy vàng bạc lên server.

**Không được xảy ra:** app này đọc được tài khoản của app kia; `cores` biết vai trò, gói mua hay giao dịch vàng;
cert đang chạy bị ảnh hưởng khi module mới lên.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **Chung code, tài khoản tách riêng (bạn chọn)** | Đúng nguyên tắc của `cores`; sự cố không lan giữa các app | Dùng ba app thì có ba tài khoản |
| Một tài khoản cho cả ba app | Đăng nhập một lần | Thêm dịch vụ trung tâm, hỏng là cả ba dừng; phải gộp người dùng trùng email |
| Viết riêng trong vàng bạc | Nhanh nhất, không cần MongoDB | Vẫn ba bản đăng nhập khác nhau |

## Cách hoạt động

```
Trình duyệt ── nút Google ──> token Google
     │
     ▼
Vàng bạc (Next.js) ── X-App-Key + token ──> cores ──> kiểm tra với khóa công khai của Google
     │                                        └── MongoDB: account_users, account_sessions
     ├── cookie httpOnly giữ mã phiên
     └── PostgreSQL: customers (SĐT), customer_transactions
```

Trình duyệt không bao giờ gọi thẳng `cores`. Mỗi request cần đăng nhập, vàng bạc hỏi `cores` mã phiên này là của ai.

## Phần trong `cores`

Module mới `internal/modules/account`, quyền khóa mới `accounts`. App nào không được cấp quyền này thì không có gì thay
đổi. Bắt đầu từ `origin/main`, không từ nhánh `feat/question-logic` đang mở.

| Route | Gửi | Nhận |
|---|---|---|
| `POST /v1/accounts/login/google` | `{credential}` | `{token, expiresAt, created, user}` |
| `GET /v1/accounts/session` | header `X-Session-Token` | `{user}` |
| `POST /v1/accounts/logout` | header `X-Session-Token` | 204, kể cả khi phiên đã hết |

`user` gồm `id`, `email`, `name`, `picture`.

| Lỗi | Khi nào |
|---|---|
| 401 `GOOGLE_INVALID` | Token sai, hết hạn, cấp cho app khác, hoặc email chưa xác minh |
| 401 `SESSION_INVALID` | Phiên không có, hết hạn hoặc đã đăng xuất |
| 403 `ACCOUNT_BLOCKED` | Tài khoản bị khóa, lúc đăng nhập và cả khi đang có phiên |
| 409 `GOOGLE_NOT_SET_UP` | Bản core này chưa có `GOOGLE_CLIENT_ID` |
| 503 `GOOGLE_DOWN` | Không lấy được khóa công khai của Google |

Quy tắc:

- **Nhận người dùng theo mã Google (`sub`), không theo email.** Email có thể được cấp lại cho người khác. Đây là quy tắc
  learning-system đang dùng. Email không bắt buộc là duy nhất.
- Lần đầu đăng nhập thì tạo tài khoản; các lần sau cập nhật email, tên và ảnh. Hai request đầu tiên cùng lúc chỉ tạo một
  tài khoản (chỉ mục duy nhất trên `appId` + `googleSub`).
- Mã phiên là 256 bit ngẫu nhiên, chỉ lưu bản băm SHA-256. Phiên dài 30 ngày, MongoDB tự xóa khi hết hạn; khi đọc vẫn
  kiểm tra lại thời hạn.
- Mọi truy vấn lọc theo `appId` lấy từ khóa của app.
- Token, mã phiên, email và tên không vào log.
- Xác minh token bằng thư viện `github.com/coreos/go-oidc/v3`, không tự viết. Không có `GOOGLE_CLIENT_ID` thì từ chối
  ngay, vì bỏ trống sẽ làm mất bước kiểm tra "token này cấp cho app nào".
- Người vận hành khóa bằng lệnh `cores account block|unblock <app> <user-id>`; khóa thì xóa luôn các phiên, có ghi audit.

Cập nhật theo: danh sách quyền khi cấp khóa, chỉ mục trong `database.go`, `config.go`, `.env.example`, trợ giúp dòng
lệnh và README (câu "It knows no accounts, roles or plans" không còn đúng).

## Phần trong vàng bạc

**Đăng nhập.** Trang `/dang-nhap` hiện nút Google chính thức, cách làm lấy từ learning-system. Bỏ nút Facebook và trang
callback; giữ dòng "Zalo (Sắp ra mắt)". Thiếu Client ID, hoặc trình duyệt chặn mã của Google, thì trang nói rõ. Route
đăng nhập chỉ nhận request từ chính trang web này (kiểm tra `Origin`).

**Phiên.** Cookie `customer_token` (httpOnly) giữ mã phiên và `customer_profile` giữ tên để hiển thị, cùng hạn với phiên.
Phiên hết hạn thì xóa cả hai và về trang đăng nhập. `cores` không trả lời thì báo "tạm thời không đăng nhập được", không
đăng xuất khách.

**Dữ liệu mới trong PostgreSQL**

- `customers`: `id` (lấy từ `cores`), `phone`, `created_at`.
- `customer_transactions`: khách, mua/bán, loại vàng, số lượng (tối đa 2 số lẻ), đơn giá, ngày, nguồn, ghi chú.

**API** `/api/customer/...` thay cho đường chuyển tiếp sang FastAPI: hồ sơ, số điện thoại, giao dịch (xem, thêm, sửa,
xóa), danh mục, đã bán. Khách chỉ thấy và sửa được giao dịch của mình.

**Cách tính.** Code FastAPI cũ không còn nên các quy tắc dưới đây là mình đặt, dựa trên những gì giao diện hiển thị:

- **Nhập trước, xuất trước:** bán ra thì trừ vào lần mua cũ nhất cùng loại vàng. Cùng ngày thì tính mua trước bán. Một lần
  bán lấy từ hai lần mua sẽ hiện thành hai dòng, mỗi dòng đúng giá mua của nó.
- **Không cho bán quá số đang có,** tính tại ngày bán. Sửa hoặc xóa lần mua khiến một lần bán cũ bị thiếu hàng cũng bị từ
  chối, kèm lý do hiện cho khách. Hiện giao diện nuốt lỗi này, sẽ sửa.
- **Giá hiện tại** là giá *mua vào* mới nhất của tiệm, vì đó là giá khách nhận được khi bán lại. Loại vàng nào chưa có giá
  thì lãi/lỗ của nó và tổng lãi/lỗ hiện "—", không cộng thiếu.
- Tổng hợp "đã bán" theo tháng hoặc năm của ngày bán.

**Số điện thoại** kiểm tra định dạng Việt Nam nhưng chưa xác minh. Giao diện hiện tự đánh dấu "đã xác minh", sẽ bỏ. Sau
này không được dùng số này để tự gắn giao dịch của cửa hàng cho khách khi chưa có OTP.

**Gỡ:** `@supabase/supabase-js`, `app/api/customer-auth/`, `app/dang-nhap/callback/`, biến `BACKEND_API_URL`.

**Biến môi trường:** `CORES_URL`, `CORES_KEY`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (cùng giá trị với `GOOGLE_CLIENT_ID` của
`cores`).

## Kiểm thử

- `cores`: đi qua toàn bộ service với khóa Google giả: token sai chữ ký, hết hạn, sai app, email chưa xác minh; hai app
  không thấy người dùng của nhau; phiên hết hạn, đăng xuất, khóa; hai lần đăng nhập đầu cùng lúc.
- Vàng bạc: kiểm thử phần nhập trước xuất trước (bán chéo nhiều lần mua, bán quá số, cùng ngày, số lẻ) và API với
  `cores` chạy thật trên máy.
- Đăng nhập bằng tài khoản Google thật cần Client ID của bạn; bạn bấm thử một lần.

## Thứ tự làm

1. Module trong `cores`, trên nhánh riêng, mở để bạn xem.
2. Vàng bạc nối vào bản `cores` chạy trên máy (app `honghang`, cổng 8110), gỡ Supabase.
3. Khi muốn chạy thật: tạo secret `CORES_ENV_HONGHANG` **trước**, rồi mới thêm `honghang` vào danh sách app trong
   `deploy.yml` và `backup.yml`; làm ngược lại thì deploy báo lỗi. Vàng bạc phải chạy cùng server với `cores`.

Merge vào `main` của `cores` sẽ tự deploy lại bản của cert. Vì vậy bước merge do bạn quyết định.

**Các đợt sau, thiết kế riêng:** learning-system (nhập người dùng cũ, giữ nguyên id), rồi cert (thêm mật khẩu, Facebook,
GitHub, xác nhận email).

## Cần từ bạn

Một Google OAuth Client ID loại Web, cho phép origin `http://localhost:3000`, về sau thêm tên miền thật. Nên tạo riêng cho
vàng bạc để màn hình Google hiện đúng tên tiệm. Không cần client secret.
