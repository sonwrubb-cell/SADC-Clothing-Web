# SADC Clothing — Website V1 (đen / trắng)

Bản website tĩnh nhiều trang, tiếng Việt, phù hợp chạy thử local và deploy lên Vercel qua GitHub. Không cần Render, không cần thẻ thanh toán và không cần cài thư viện npm.

## Chức năng trong bản V1

- 5 trang chính: Trang chủ, Sản phẩm, Phụ kiện, Liên hệ, Về chúng tôi.
- Trang Sản phẩm có bộ lọc Nam / Nữ / Unisex, tìm kiếm và sắp xếp; có 15 sản phẩm mẫu (mỗi nhóm 5 sản phẩm).
- Trang Phụ kiện có 5 sản phẩm mẫu.
- 20 ảnh sản phẩm đã được đặt trong `public/assets/products/`.
- Chi tiết sản phẩm có chọn size / màu và thêm vào giỏ hàng.
- Giỏ hàng lưu trên trình duyệt bằng `localStorage`, có tăng / giảm số lượng / xóa.
- Form đặt thử lưu cục bộ trong trình duyệt và hiển thị thông báo rõ ràng.
- Responsive cho điện thoại, máy tính bảng và máy tính.
- Trang Về chúng tôi cố ý để nội dung câu chuyện trống để chủ shop tự viết.

## Lưu ý về giới hạn bản V1

Đây là bản frontend demo để xem giao diện. Chưa kết nối backend, Google Sheets, email, cổng thanh toán, quản lý đơn hàng tập trung hoặc tài khoản khách hàng. Giỏ hàng và đơn đặt thử chỉ lưu trên trình duyệt đang sử dụng, không gửi về shop. Giá và mô tả là dữ liệu minh họa; ảnh đã tạo là ảnh minh họa sản phẩm, cần thay bằng ảnh hàng thật trước khi kinh doanh.

## Chạy trên máy tính Windows

1. Cài Node.js LTS nếu máy chưa có: https://nodejs.org/
2. Giải nén thư mục `SADC_Clothing_Web_V1` vào nơi dễ tìm, ví dụ `D:\SADC_Clothing_Web_V1`.
3. Nhấp đúp `start.bat`.
4. Website mở ở `http://localhost:5500`.
5. Giữ cửa sổ CMD mở trong lúc xem web. Để dừng, nhấn `Ctrl + C`.

Có thể chạy thủ công bằng PowerShell/CMD trong thư mục dự án:

```bash
node server.js
```

## Nơi chỉnh sửa sau này

| Muốn chỉnh | Mở file / thư mục |
|---|---|
| Tên shop, slogan, thông tin liên hệ, mạng xã hội | `public/js/config.js` |
| Tên, giá, mô tả, size, màu, tình trạng sản phẩm | `public/js/products.js` |
| Ảnh từng sản phẩm | `public/assets/products/` |
| Logo | `public/assets/brand/sadc-mark.svg` |
| Màu sắc, font, kích thước, bố cục (CSS đã chia nhóm, có chú thích) | `public/css/style.css` |
| Cách hoạt động giỏ hàng, bộ lọc, modal | `public/js/app.js` |
| Nội dung và khung các trang | `public/*.html` và phần render trang trong `public/js/app.js` |

### Thay ảnh sản phẩm

Thay file ảnh trong `public/assets/products/` nhưng giữ nguyên tên file hiện có để website tự cập nhật. Nên dùng ảnh vuông hoặc gần vuông, nền sạch, dung lượng tối ưu dưới 500 KB mỗi ảnh.

### Sửa sản phẩm

Mở `public/js/products.js`, mỗi sản phẩm là một object trong mảng `window.SADC_PRODUCTS`. Có thể sửa `name`, `price`, `oldPrice`, `description`, `sizes`, `colors`, `status`, `stock` và `image`. Giá tính bằng VND, không nhập dấu chấm hoặc ký hiệu tiền vào số.

## Đưa lên GitHub và Vercel

1. Tạo repository GitHub mới (có thể để Private).
2. Giải nén ZIP; upload toàn bộ **nội dung bên trong** `SADC_Clothing_Web_V1` lên thư mục gốc repository. Giữ nguyên thư mục `public` và file `server.js`.
3. Truy cập https://vercel.com/ và đăng nhập bằng GitHub.
4. Chọn **Add New → Project**, import repository vừa tạo.
5. Ở cấu hình Project:
   - Framework Preset: **Other**
   - Root Directory: để trống
   - Build Command: để trống / Override tắt
   - Install Command: để trống
   - Output Directory: **public**
6. Nhấn Deploy. Vercel sẽ phục vụ các file tĩnh trong thư mục `public`.

Vercel docs: https://vercel.com/docs/builds và https://vercel.com/docs/deployments.

Mỗi khi bạn sửa code trên máy, kiểm tra local, rồi upload file đã sửa lên đúng vị trí GitHub và Commit changes; Vercel tự tạo deployment mới khi có commit trên nhánh production.

## Mua tên miền sau này

Khi đã mua domain, vào Vercel Project → Settings → Domains → Add Domain, nhập tên miền và cập nhật DNS theo hướng dẫn Vercel. Chỉ cấu hình domain sau khi website preview đã ổn định.


## Chỉnh CSS dễ dàng (không cần nhớ từng selector)

Mở `public/css/style.css` bằng Visual Studio Code. File CSS đã được xuống dòng, chia mục và có chú thích tiếng Việt. Dùng `Ctrl + F` để tìm tên biến hoặc tiêu đề mục.

### Cỡ chữ — chỉnh ở đầu file, dòng 42–48

Trong khối `:root`, bạn có thể thay đổi các giá trị sau:

| Biến | Dùng cho | Giá trị hiện tại |
|---|---|---:|
| `--font-body` | Chữ nội dung chung | `17px` |
| `--font-nav` | Chữ menu | `15px` |
| `--font-product` | Tên và giá sản phẩm | `16px` |
| `--font-small` | Nội dung phụ | `13px` |
| `--font-caption` | Nhãn nhỏ | `12px` |

Ví dụ, muốn chữ sản phẩm lớn hơn nữa, đổi `--font-product: 16px;` thành `17px;`.

### Cỡ chữ trên điện thoại

Tìm `RESPONSIVE: (max-width:700px)` hoặc tìm `--font-body` lần thứ hai. Các biến trong `:root` của phần này chỉ áp dụng cho màn hình điện thoại. Giá trị hiện tại: body `16px`, menu `14px`, sản phẩm `15px`, nội dung phụ `12px`, nhãn nhỏ `11px`.

### Các phần CSS theo chức năng

- `01. NỀN TẢNG & BIẾN GIAO DIỆN`: màu sắc, font, bo góc, bóng đổ.
- `02. ĐẦU TRANG & ĐIỀU HƯỚNG`: logo, menu, biểu tượng giỏ hàng.
- `03. TRANG CHỦ & DANH MỤC`: banner, danh mục và các dải thông tin.
- `04. SẢN PHẨM & BỘ LỌC`: thẻ sản phẩm, giá, trạng thái, bộ lọc.
- `05. GIỎ HÀNG & ĐẶT HÀNG`: giỏ hàng và form đặt thử.
- `06. LIÊN HỆ` và `07. VỀ CHÚNG TÔI`: hai trang nội dung.
- `08. CHÂN TRANG`: footer.
- Các mục `RESPONSIVE`: cách giao diện thay đổi trên tablet và điện thoại.

**Mẹo:** Hãy sửa các biến trong `:root` trước. Chỉ sửa selector riêng lẻ khi bạn muốn thay đổi một bộ phận cụ thể. Sau khi lưu, tải lại website bằng `Ctrl + F5` để thấy CSS mới.
