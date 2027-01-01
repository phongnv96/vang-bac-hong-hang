# Trưng bày sản phẩm: khách xem như trang bán hàng, mua tại quầy

Trạng thái: **đã duyệt** ngày 31/12/2026. Đã đổi sau đó: tiền công không còn hiện cho khách, xem
[bản thiết kế bốn góc](2026-12-31-bon-goc-design.md).

Chỗ nào ghi *(đề xuất)* là phần người thiết kế tự quyết, chưa được bạn xác nhận riêng.

## Mục đích

Khách thấy tiệm có nhiều món, đủ loại, luôn mới; ưng món nào thì nhắn Zalo, gọi hoặc ghé tiệm. Chủ tiệm tự đăng bằng điện
thoại, không cần ai sửa web. **Phần khách nhìn thấy quan trọng hơn phần quản lý.**

Hiện `/san-pham` chỉ có bốn món mẫu viết trong code, món nào bấm vào cũng ra cùng một trang, nút lọc không chạy, form tư vấn
không gửi đi đâu, và có hai đánh giá giả.

## Phạm vi

**Có:** trang danh sách, trang từng món, bộ sưu tập theo dịp, giá tính theo ngày, phần Sản phẩm trong `/admin`, nối với
trang chủ.

**Không:** giỏ hàng, đặt cọc, thanh toán, giao hàng, tài khoản nhân viên, đánh giá của khách, tìm kiếm bằng chữ.

**Không được xảy ra:**
- Khách thấy con số tồn kho. Chỉ hiện "Còn hàng" hoặc "Hết hàng".
- Hiện giá tính từ giá vàng của ngày khác, hoặc tự đoán phần còn thiếu.
- Hiện món, ảnh hay đánh giá không có thật như thể của tiệm.
- Đăng một món mất công tới mức chủ tiệm bỏ dở. Mục tiêu *(đề xuất)*: dưới một phút khi đã có ảnh.

## Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **Thêm mục Sản phẩm trong `/admin` (bạn chọn)** | Một nơi cho cả giá và hàng, tính giá theo ngày tự nhiên, đúng cách chia của tiệm | Tự làm màn hình đăng, cần kho ảnh |
| Dịch vụ nội dung có sẵn (Sanity) | Có sẵn màn hình đăng và kho ảnh | Thêm tài khoản và một trang lạ, dữ liệu ở bên thứ ba |
| Google Sheets và Drive | Gần như không làm màn hình đăng | Khó gõ trên điện thoại, dễ sai, gắn ảnh rắc rối |

## Đã tham khảo

PNJ, DOJI, Huy Thanh, Bảo Tín Minh Châu, xem ngày 31/12/2026. Lấy: ô lối vào pha trộn dịp, người dùng và chất liệu; bộ theo mùa
đặt trên bộ lọc; đồ cưới luôn tách riêng; lọc theo giá; Nam, Nữ, Trẻ em. Không lấy: hàng chục bộ lọc và khuyến mãi, vì tiệm ít
món hơn nhiều.

## Mỗi món có gì

| Thông tin | Bắt buộc | Ghi chú |
|---|---|---|
| Ảnh | ít nhất 1, tối đa 6 | Ảnh đầu là ảnh chính, đổi thứ tự được |
| Tên | có | |
| **Là món gì** | có, chọn một | Nhẫn, Dây chuyền, Lắc và vòng, Bông tai, Kiềng, Mặt dây, Khác |
| **Bằng gì** | có, chọn một | Các loại trên bảng giá: Nhẫn Tròn, Nữ Trang, Vàng Tây 10K, Bạc. Hoặc "Khác" kèm tên chất liệu |
| **Cho ai** | có, chọn một hoặc nhiều | Nữ, Nam, Trẻ em. Không chọn sẵn |
| **Dịp nào** | không, chọn nhiều | Chính là các bộ sưu tập bên dưới |
| **Cách tính giá** | có | Theo cân nặng, giá cố định, hoặc báo giá riêng |
| Số lượng | có, chọn sẵn 1 | Chỉ chủ tiệm thấy. Về 0 là "Hết hàng" |
| Trọng lượng (chỉ) | khi tính theo cân nặng | Nhận số lẻ như 1,5 |
| Tiền công | khi tính theo cân nặng | Nhập 0 được, nhưng không được bỏ trống |
| Giá cố định | khi chọn giá cố định | |
| **Cỡ** | không | Món có nhiều cỡ thì mỗi cỡ có tên, số lượng, và trọng lượng hoặc giá riêng *(đề xuất)* |
| Mô tả, loại đá | không | |
| Nổi bật | không | Được ô ảnh lớn |

Mỗi món có mã ngắn tự cấp như `HH-012` *(đề xuất)*, để khách đọc cho tiệm qua điện thoại và chủ tiệm tìm lại được.

## Cách tính giá

Chủ tiệm chọn một trong ba cách cho mỗi món *(đề xuất)*:

- **Theo cân nặng** (chọn sẵn cho Nhẫn Tròn, Nữ Trang, Vàng Tây 10K): `giá bán ra hôm nay của loại đó (đồng mỗi chỉ) × trọng
  lượng + tiền công`, làm tròn tới 1.000 đồng. Khách thấy "Khoảng … đ" kèm tiền công. Trang chi tiết tách ra: giá một chỉ hôm
  nay, tiền vàng, tiền công, tổng. Hôm nay tiệm chưa đăng giá loại đó thì hiện "Nhắn Zalo hỏi giá".
- **Giá cố định** (chọn sẵn cho Bạc và "Khác"): khách thấy đúng số chủ tiệm gõ, không có chữ "Khoảng", không tách tiền công.
- **Báo giá riêng:** luôn hiện "Nhắn Zalo hỏi giá". Dùng cho món có đá đáng tiền.

**Bạc chưa cho tính theo cân nặng.** Chưa biết giá Bạc trên bảng là một chỉ hay một lượng; tính nhầm sẽ lệch 10 lần. Khi tiệm
xác nhận đơn vị thì mở ra. Thị trường thường
niêm yết bạc theo lượng. Ba loại vàng coi là giá một chỉ, như sổ tích lũy đang tính và khớp mặt bằng giá thị trường *(cần tiệm
xác nhận)*.

**Món nhiều cỡ:** danh sách hiện "Từ …" với giá thấp nhất trong các cỡ còn hàng. Trong trang món, khách chọn cỡ thì giá và
còn hay hết đổi theo. Còn ít nhất một cỡ thì món còn hàng. Món một cỡ không thấy phần chọn cỡ, và đăng nhanh như thường.

- "Hôm nay" tính theo giờ Việt Nam. Code hiện lấy giờ của máy chủ, mà Vercel chạy giờ UTC, nên từ 0 tới 7 giờ sáng sẽ lấy giá
  hôm trước. Phải sửa ở chỗ dùng chung `src/lib/prices-date.ts`, vì bảng giá cũng bị.
- Giá lấy lại mỗi lần mở trang, không lưu sẵn vào từng món.

## Bộ sưu tập

Chủ tiệm tự tạo: tên, ảnh bìa, một câu giới thiệu, ngày bắt đầu và kết thúc (đều có thể bỏ trống). Có sẵn hai bộ không
đặt ngày là "Đồ cưới" và "Quà tặng"; đổi tên được, không xóa được, vì là lối vào của trang sản phẩm.

- Bộ có đặt ngày và đang trong mùa: hiện ở đầu trang sản phẩm và trên trang chủ. Hết mùa tự ẩn, các món trong đó vẫn còn trong cửa hàng.
- Nhiều bộ cùng mùa: bộ sắp kết thúc đứng trước *(đề xuất)*. Bộ chủ tiệm tự tạo mà không đặt ngày: có trang riêng để gửi
  link, không chiếm chỗ đầu trang.
- Bộ chưa có món nào đang hiện thì không hiện cho khách.

## Khách thấy gì

**Trang danh sách `/san-pham`**

```
1. Bộ sưu tập đang mùa: ảnh lớn, tên, một câu
2. Bạn đang tìm gì?   (6 ô ảnh)
   Đồ cưới · Cho bé · Quà tặng · Trang sức vàng · Trang sức bạc · Vàng tích trữ
3. Mới về             (một hàng vuốt ngang)
4. Tất cả món
   Loại · Chất liệu · Cho ai · Giá      [ ] Chỉ món còn hàng
```

- **Sáu ô lối vào:** Đồ cưới và Quà tặng là hai bộ sưu tập quanh năm có sẵn. Cho bé, Trang sức vàng, Trang sức bạc là bộ lọc
  bật sẵn. **Vàng tích trữ** không phải danh sách món mà dẫn tới bảng giá hôm nay ở trang chủ, vì người mua nhẫn tròn trơn
  quan tâm giá trước. Ô nào chưa có món thì ẩn, riêng Vàng tích trữ luôn có. Ảnh ô lấy từ món mới nhất trong nhóm, chủ tiệm
  không phải chọn; ô Vàng tích trữ dùng một ảnh cố định *(đề xuất)*.
- **Lọc theo giá:** dưới 2 triệu, 2 đến dưới 5, 5 đến dưới 15, từ 15 triệu *(đề xuất, chỉnh lại khi đã có hàng thật)*. So
  theo giá hôm nay; món nhiều cỡ khớp khi có một cỡ còn hàng nằm trong mức. Món báo giá riêng hoặc chưa có giá không thuộc mức
  nào, và trang nói rõ có bao nhiêu món như vậy đang không hiện.
- **Mới về** ẩn khi có dưới bốn món mới. Khi khách đã lọc thì phần 1 tới 3 ẩn đi, lên thẳng kết quả.

- Phần "Tất cả món" chưa lọc: bày kiểu **tủ kính**, món nổi bật ở ô lớn, to nhỏ xen kẽ. Lọc rồi: **lưới đều**, dễ so sánh *(đề xuất, dựa trên
  bản phác đã xem)*. Trên điện thoại hai món một hàng.
- Lọc kết hợp được, ví dụ Lắc + Bạc + Trẻ em + dưới 2 triệu. Bộ lọc nằm trên địa chỉ trang nên gửi link cho người khác vẫn đúng.
- Loại hoặc chất liệu chưa có món nào thì không hiện nút lọc đó.
- Mỗi món: ảnh, tên, chất liệu và trọng lượng, giá, còn hay hết. Món đăng trong 30 ngày có nhãn "Mới về" *(đề xuất)*.
- Thứ tự: nổi bật, rồi mới nhất; món hết hàng xuống cuối *(đề xuất)*. Mỗi lần hiện 24 món, có nút xem thêm.
- Không có món khớp: nói rõ, có nút bỏ lọc và nút nhắn Zalo hỏi. Tiệm chưa đăng món nào: trang nói sắp có và mời nhắn Zalo,
  không hiện hàng mẫu.

**Trang từng món**

- Ảnh lớn, vuốt xem các ảnh khác, chạm để phóng to. **Bảng tách tiền vàng và tiền công** trên giấy sổ như trang chủ, đặt
  ngay cạnh ảnh: trong các trang đã tham khảo không nơi nào cho khách thấy điều này. Vài món cùng loại ở dưới.
- Ba nút: **Nhắn Zalo hỏi món này**, Gọi tiệm, Đường tới tiệm. Zalo không cho điền sẵn tin nhắn qua link, nên bấm nút sẽ chép
  sẵn câu "Tôi hỏi món HH-012, tên, link" và mở Zalo, kèm dòng nhắc dán vào.
- Hết hàng: ảnh mờ đi, nút đổi thành "Hỏi đặt món tương tự", vì tiệm có thợ làm theo mẫu.
- Gửi link qua Zalo hay Facebook hiện đúng ảnh, tên và mã món. Không kèm giá, vì giá đổi theo ngày.
- Món đã ẩn hoặc xóa: trang nói món này không còn trưng bày và đưa về danh sách.

**Trang chủ**

- Có bộ đang mùa thì hiện bộ đó ngay trên phần trang sức.
- Bốn ô ảnh hiện tại thay bằng bốn món nổi bật còn hàng. Chưa đủ bốn thì giữ nguyên bốn ảnh minh họa có ghi chú; không trộn
  ảnh thật với ảnh minh họa.

**Gỡ bỏ:** hàng mẫu, form tư vấn, hai đánh giá giả.

## Chủ tiệm làm gì

`/admin` có hai mục: Giá và Sản phẩm. Phần Giá giữ nguyên. Phần Sản phẩm làm cho điện thoại trước:

- **Danh sách:** ảnh nhỏ, tên, mã, số lượng. Bấm **−1** ngay trên dòng khi vừa bán một món; món nhiều cỡ thì hỏi cỡ
  nào. Có nút Ẩn.
- **Đăng món:** chụp hoặc chọn ảnh, tên, bốn mục chọn bằng nút, số lượng. Rồi tới giá; mô tả, đá, nổi bật ở dưới cùng. Có dòng
  xem trước giá khách sẽ thấy, hoặc lý do chưa tính được giá.
- **Bộ sưu tập:** tạo, sửa, chọn món.
- Ẩn là cách bỏ món khỏi web, lấy lại được. Xóa hẳn chỉ làm được với món đã ẩn và phải xác nhận.
- Mất mạng hoặc hết phiên đăng nhập lúc bấm đăng thì không mất phần đã nhập: đăng nhập lại ngay trên màn hình đó rồi gửi
  lại. Nếu trang bị đóng, phần chữ được giữ trên máy, còn ảnh phải chọn lại *(đề xuất)*.

## Ràng buộc

- Mọi thao tác ghi phải qua phiên admin đang có, kiểm tra ở máy chủ. Dữ liệu trả cho khách không chứa số lượng hay món đã ẩn.
- Ảnh thu nhỏ trên điện thoại trước khi gửi (cạnh dài khoảng 1.600 px): nhanh hơn, dưới giới hạn 4,5 MB mỗi lần gửi của
  Vercel, và mất luôn vị trí GPS trong ảnh. Máy chủ vẫn phải kiểm tra lại loại tệp và dung lượng.
- Kho ảnh: trên máy phát triển lưu vào ổ đĩa, bản thật dùng Vercel Blob *(đề xuất)*, vì ổ đĩa của Vercel không giữ tệp. Phần
  lưu ảnh tách riêng để đổi nơi khác được.
- Dùng PostgreSQL và cách viết đang có trong repo. Các bảng `products`, `product_images`, `categories` đã có nhưng trống, đổi
  cấu trúc được. `orders` và `reviews` không dùng, để nguyên.
- Giao diện khách theo `DESIGN.md`. Giấy sổ được dùng thêm ở bảng tách giá, cập nhật quy tắc này trong tài liệu. Phần admin
  giữ bộ màu đỏ vàng hiện tại.
- Dùng được bằng bàn phím, có bản đứng yên khi khách tắt chuyển động.
- Bản thật cần database trên mạng (PR số 6) và kho ảnh. Trước đó làm và thử trên máy.

## Thứ tự làm

1. Dữ liệu, giá theo giờ Việt Nam, đăng món trong admin.
2. Trang danh sách và trang từng món, gỡ hàng mẫu.
3. Bộ sưu tập.
4. Nối trang chủ, ảnh khi chia sẻ link.

Xong bước 2 là đã dùng được.

## Biết là xong khi

- Trên điện thoại: đăng một món có ảnh thật, thấy ngay ở trang danh sách với giá đúng bằng phép tính tay.
- Đổi giá trong admin, mở lại trang món tính theo cân nặng thì giá đổi theo, món giá cố định thì không. Xóa giá hôm nay thì thành "Nhắn Zalo hỏi giá".
- Món ba cỡ: "Từ …" đúng cỡ rẻ nhất còn hàng, hết cỡ đó thì chuyển sang cỡ kế.
- Bấm −1 tới 0 thì khách thấy "Hết hàng". Không nơi nào khách tải về được số lượng.
- Lọc "dưới 2 triệu" ra đúng các món theo giá hôm nay, đổi giá vàng thì kết quả đổi theo.
- Bộ sưu tập hết ngày thì tự ẩn khỏi trang chủ và đầu trang sản phẩm.
- Không có phiên admin thì không thêm, sửa, xóa hay tải ảnh lên được.
- Có kiểm tra tự động cho phép tính giá (cả ba cách và nhiều cỡ), ngày theo giờ Việt Nam, lọc theo giá, mùa của bộ sưu tập và quyền ghi.

## Để người làm quyết

Cấu trúc bảng và đường dẫn API, thư viện vuốt ảnh, cách nén ảnh, chi tiết hiệu ứng, cách bày ô lớn nhỏ trên từng cỡ màn hình.
