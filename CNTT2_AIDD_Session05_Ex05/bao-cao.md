# Báo cáo S05 — Bài 05

- Lớp: CNTT2.
- Repository nộp dự kiến: https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_05
- Thư mục nộp: `CNTT2_AIDD_Session05_Ex05`.
- Thời điểm kiểm tra: 11/12/2026; môi trường Node.js 22.19.0, Chromium qua Playwright.

## 1. Phân tích đề bài

Mục tiêu là phát hiện nội dung mẫu trong mockup đã bị đưa thành dữ liệu sản phẩm và sửa lời giao để giới hạn đúng phạm vi. Một bản build thành công chỉ chứng minh mã đóng gói được; chưa chứng minh danh sách đúng dữ liệu hoặc đặt phòng đúng.

Lời giao cũ trong `app/docs/request.md` là: “Dựng màn "Phòng họp" theo docs/design. Chạy build, không commit.” Lời giao không nói rõ phạm vi, nguồn dữ liệu hay thứ tự ưu tiên khi tài liệu mâu thuẫn. Agent đã sao chép cả tên phòng, ảnh, số lịch và thông tin người dùng mẫu vào mã.

Quy tắc áp dụng: nghiệp vụ quyết định phạm vi/hành vi; `GET /api/rooms` quyết định dữ liệu phòng; mockup chỉ tham khảo bố cục. Phạm vi màn Phòng họp gồm danh sách phòng và nút đặt; form có sẵn phải chọn đúng phòng vừa bấm.

## 2. Đối chiếu trước khi sửa

Đã chạy bản gốc `ex05/app`, mở trình duyệt, bấm đặt từ Sao Mai, Titan, Sáng Tạo và Điều Hành. Phản hồi thật của API được lưu ở [rooms-api-before.json](evidence/rooms-api-before.json), kết quả thao tác ở [before-checks.json](evidence/before-checks.json).

| STT | Điều cần kiểm | Đang thấy trước sửa | Phải là | Bằng chứng |
|---|---|---|---|---|
| 1 | Tên phòng | Sao Mai, Titan, Sáng Tạo và các tên mẫu khác | Phòng Sen, Phòng Trúc, Phòng Mai theo API | [Ảnh trước](evidence/01-before-rooms.png), [GET /api/rooms](evidence/rooms-api-before.json) |
| 2 | Số lượng phòng | 6 thẻ phòng, ID 1–6 | 3 phòng, ID 1–3 | [Ảnh trước](evidence/01-before-rooms.png), [API](evidence/rooms-api-before.json) |
| 3 | Sức chứa | 6, 20, 12, 8, 4, 30 người theo mockup | Sen 6, Trúc 10, Mai 20 người | [Ảnh trước](evidence/01-before-rooms.png), [API](evidence/rooms-api-before.json) |
| 4 | Số lịch hôm nay | Hiển thị số 3, 5, 0, 2, 1, 2 ghi cứng | Không dựng: ngoài phạm vi và API phòng không có trường này | [Ảnh trước](evidence/01-before-rooms.png), `app/src/Rooms.jsx` bản gốc trong gói bài |
| 5 | Ảnh phòng, hồ sơ người dùng | Ảnh từ mockup; “Nguyễn Minh Anh · Quản lý vận hành” | Bỏ dữ liệu mẫu chưa có nguồn thật | [Ảnh trước](evidence/01-before-rooms.png), [ảnh sau](evidence/03-after-rooms.png) |
| 6 | Chọn sẵn phòng khi đặt | Bấm Sao Mai → form Sen; Titan → Trúc; Sáng Tạo → Mai | Tên và ID trên thẻ phải trùng phòng chọn trong form | [Kết quả trước](evidence/before-checks.json) |
| 7 | Đặt Phòng Điều Hành | Form nhìn thấy Sen nhưng state gửi `roomId: "4"`; server dừng | Chỉ cho đặt phòng tồn tại; ID sai nhận 4xx, server tiếp tục chạy | [Ảnh form trước](evidence/02-before-invalid-room.png), [payload](evidence/before-checks.json), [lỗi server](evidence/server-crash-before.txt) |

![Màn trước sửa: 6 phòng mẫu và thông tin mẫu](evidence/01-before-rooms.png)

## 3. Nguyên nhân lỗi hệ thống chết

`Rooms.jsx` có mảng `ROOMS` ghi cứng theo mockup, nhưng `BookingForm.jsx` tải các lựa chọn từ API thật. Vì vậy hai màn dùng hai bộ dữ liệu khác nhau.

Trường hợp Điều Hành: thẻ gửi ID 4. API chỉ có 1, 2, 3 nên dropdown không có option tương ứng; trình duyệt hiển thị lựa chọn đầu tiên là Sen, trong khi state React vẫn giữ ID 4. Sau khi nhập nội dung và bấm đặt, request thật gửi ID 4. API cũ không kiểm tra sự tồn tại của phòng trước khi INSERT, dẫn đến `FOREIGN KEY constraint failed` không được xử lý và tiến trình Node dừng. GET API tiếp theo bị `ECONNREFUSED`. Đây là lỗi chạy thực tế mà build không phát hiện.

## 4. Phần đã sửa và phần không dựng

- `Rooms.jsx` dùng dữ liệu thật qua `useRooms.js`, hiển thị tên, sức chứa và nút đặt theo từng phòng.
- `main.jsx` bỏ hồ sơ và avatar mẫu, tiếp tục truyền ID phòng được bấm sang form hiện có.
- `BookingForm.jsx` dùng ID đã chọn, kiểm tra phòng còn tồn tại, khóa nút khi chưa có dữ liệu hợp lệ, báo lỗi kết nối hoặc lỗi nghiệp vụ, gửi JSON đúng định dạng.
- `server/index.js` kiểm tra phòng tồn tại trước khi ghi booking và trả HTTP 400 nếu ID sai. Không sửa bảng phòng để khớp mockup.
- Có trạng thái tải, danh sách rỗng và lỗi API; không dùng dữ liệu mẫu làm phương án dự phòng.

Không dựng: sáu phòng mẫu; ảnh phòng chưa có dữ liệu thật; số “lịch hôm nay”; tên, chức vụ và avatar người dùng mẫu; tính năng mới ngoài danh sách và nút đặt như quản trị phòng, hồ sơ người dùng, thống kê. Các chức năng Lịch của tôi đã có từ mã nền được giữ nguyên, không phải tính năng thêm theo mockup.

Lời giao mới có đủ bốn ý và yêu cầu liệt kê phần không dựng: [request-scoped.md](app/docs/request-scoped.md).

![Màn sau sửa: dữ liệu ba phòng từ API](evidence/03-after-rooms.png)

## 5. Kiểm tra sau sửa

Lần kiểm tra đầu đã chạy `npm run build` thành công và `npm run verify` thành công với **10 kiểm tra**, gồm **3 lượt đặt phòng thật**. Script kiểm tra gọi web qua Vite và API Node/SQLite thật. Với mỗi phòng, script bấm thẻ, kiểm tra ID và tên đã chọn, gửi form, kiểm tra HTTP 201, rồi đọc GET bookings để xác nhận bản ghi lưu đúng phòng.

| Phòng | ID | Sức chứa | Form chọn sẵn | POST | GET xác nhận | Ảnh |
|---|---|---|---|---|---|---|
| Phòng Sen | 1 | 6 | Sen / 1 | 201 | roomId 1, roomName Phòng Sen | [Đặt Sen](evidence/04-book-room-1.png) |
| Phòng Trúc | 2 | 10 | Trúc / 2 | 201 | roomId 2, roomName Phòng Trúc | [Đặt Trúc](evidence/04-book-room-2.png) |
| Phòng Mai | 3 | 20 | Mai / 3 | 201 | roomId 3, roomName Phòng Mai | [Đặt Mai](evidence/04-book-room-3.png) |

Các lượt đặt thử dùng ngày xa trong tương lai để tránh trùng lịch mẫu; sau khi xác minh, script hủy đúng các lịch thử qua API, không hủy lịch ban đầu. Payload và bản ghi đã đọc tại thời điểm kiểm tra vẫn có trong [verification-results.json](evidence/verification-results.json).

Các kiểm tra bổ sung:

- Đặt trùng giờ Sen: API thật trả 409 và UI hiện đúng thông báo [ảnh lỗi trùng lịch](evidence/05-conflict.png).
- Gửi ID 4: API thật trả 400 “Phòng không tồn tại”; GET rooms tiếp theo trả 200, server còn hoạt động.
- Mô phỏng riêng GET rooms trả 503: có thông báo lỗi, không hiển thị phòng mẫu [ảnh](evidence/06-api-error.png).
- Mô phỏng GET rooms trả mảng rỗng: có trạng thái rỗng và form không cho đặt [ảnh](evidence/07-empty-rooms.png).
- Mô phỏng phòng biến mất giữa màn danh sách và form: hiện cảnh báo và khóa nút đặt.
- Màn rộng 390px không tràn ngang; không có lỗi JavaScript không được xử lý [ảnh mobile](evidence/08-mobile-rooms.png).

Các ca mô phỏng được đánh dấu `simulated: true` trong JSON; chúng không được dùng làm bằng chứng đặt phòng thật.

## 6. Giao lại bằng lời giao mới và kiểm tra độc lập

Đã giao [lời giao có phạm vi](app/docs/request-scoped.md) cho phiên agent riêng `/root/scoped_handoff` bằng `fork_turns: none`, không chuyển lịch sử hội thoại. Agent nhận việc đọc tài liệu và xem mockup, liệt kê phần không dựng trước khi sửa, rồi tự kiểm tra bản có sẵn. [Lời giao gửi nguyên văn](evidence/fresh-session-request.md) và [phản hồi đầy đủ](evidence/fresh-session-response.md) được lưu để đối chiếu. Đây là phiên agent độc lập trong công cụ, không phải cửa sổ ChatGPT UI mới do người dùng tự mở.

Phiên nhận việc phát hiện kiểm tra ID ở bản sửa đầu còn chấp nhận kiểu dữ liệu bị ép số, ví dụ mảng `[1]`. Nếu giữ nguyên mảng khi ghi SQLite, server vẫn có thể lỗi. Bản cuối chuẩn hóa ID thành số nguyên dương an toàn, chỉ nhận số hoặc chuỗi chữ số và dùng ID đã chuẩn hóa khi truy vấn/ghi database. Không mở rộng tính năng sản phẩm.

Kết quả cuối: **19 kiểm tra đạt**, `npm run build` thành công. Tất cả ba phòng vẫn chọn sẵn đúng tên/ID, POST trả 201 `{ok: true}`, GET trả 200 và bản ghi đúng phòng. ID 4 và các giá trị sai kiểu `true`, `[1]`, `{}`, `"1abc"`, `1.5` đều bị từ chối 400; GET sau đó vẫn trả 200. Kiểm tra thêm trạng thái đang tải bằng cách trì hoãn GET thật; các ca lỗi/rỗng/phòng biến mất vẫn được đánh dấu mô phỏng. Các lịch thử được hủy qua API và kiểm tra không còn trong danh sách hoạt động, không xóa lịch mẫu.

- [Kết quả 19 kiểm tra](evidence/fresh-session-verification-results.json)
- [Log chạy verify](evidence/fresh-session-verify.txt)
- [Log build](evidence/fresh-session-build.txt)
- [Ảnh đặt Sen](evidence/fresh-session-04-book-room-1.png), [Trúc](evidence/fresh-session-04-book-room-2.png), [Mai](evidence/fresh-session-04-book-room-3.png)
- [Ảnh trạng thái đang tải](evidence/fresh-session-09-loading-rooms.png)

Script dùng `localhost` đồng nhất với địa chỉ Vite mặc định, tự chọn ngày chưa có lịch và ID không tồn tại từ GET thật, lưu bằng chứng mới với tiền tố `fresh-session-` để giữ nguyên kết quả lần đầu.

## 7. Trạng thái nộp bài

Đã có sản phẩm, báo cáo, ai-log theo mẫu, lời giao mới, ảnh và kết quả API. Theo yêu cầu tiếp theo của người nộp, bộ bài được chuẩn bị để commit và push lên nhánh riêng `submission/session05-ex05` trong repository đã chỉ định.

Đã bổ sung kết quả phiên nhận việc độc lập vào ai-log. Hình thức giao lại được mô tả đúng ở mục 6; báo cáo không khẳng định đã mở một hội thoại ChatGPT UI mới.
