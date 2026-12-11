# Kiểm tra lại trong phiên agent độc lập

Đây là phiên agent độc lập nhận lời giao nguyên khối từ `app/docs/request-scoped.md`, không nhận lịch sử hội thoại trước; không phải hội thoại ChatGPT UI mới. Đã đọc lời giao cũ, README thiết kế, HTML và xem trực tiếp ảnh mockup trước khi sửa.

## Phần không dựng — ghi trước khi sửa

- Không dựng sáu phòng mẫu Sao Mai, Titan, Sáng Tạo, Điều Hành, Họp Nhanh, Tập Huấn; không đổi database theo tên hay sức chứa mockup.
- Không dựng ảnh phòng, ảnh đại diện, hồ sơ Nguyễn Minh Anh / Quản lý vận hành vì API phòng không cung cấp dữ liệu này.
- Không dựng badge số lịch hôm nay 3/5/0/2/1/2; không suy đoán thống kê.
- Không thêm Tổng quan, Lịch đặt phòng hay chức năng mới từ mockup; giữ luồng Đặt phòng và Lịch của tôi hiện có.
- Không giữ hậu tố tên bản thiết kế “v2”, không dùng dữ liệu giả thay thế khi API lỗi.
- Chỉ tham khảo bố cục thẻ, màu và nút; dữ liệu/hành vi tuân theo lời giao nghiệp vụ và API thật.

## Kế hoạch kiểm tra

Kiểm tra lại mã có sẵn, chạy web thật qua cổng 5190/5191, đặt lần lượt mọi phòng GET trả về, đối chiếu select, POST roomId, HTTP 201 và GET bản ghi đã lưu. Thử ID không tồn tại rồi GET lại để xác nhận server sống. Mô phỏng riêng các trạng thái tải, rỗng, lỗi và phòng bị xóa; phân biệt với API thật trong kết quả. Chạy verify và build, lưu log mới có tiền tố fresh-session.

## Kết quả thực hiện

Đã đọc `Rooms.jsx`, `main.jsx`, `BookingForm.jsx`, `useRooms.js`, API và database, script verify, cấu hình Vite; đã xem ảnh mockup PNG và ảnh web thật desktop, form Phòng Trúc, mobile. Bản có sẵn đã đáp ứng bố cục và luồng đặt đúng phòng nên không cần sửa giao diện.

Tệp mã đã sửa:

- `app/server/index.js`: chỉ nhận roomId là số nguyên an toàn dương hoặc chuỗi chữ số; chuẩn hóa trước mọi truy vấn đặt phòng. Cách cũ dùng `Number(roomId)` để kiểm tra rồi truyền bản gốc vào SQLite, nên boolean/mảng có thể vượt kiểm tra nhưng gây lỗi binding. Không sửa danh sách phòng hoặc mở rộng nghiệp vụ khác.
- `app/scripts/verify.mjs`: dùng `localhost` khớp Vite mặc định (máy này Vite nghe `::1`, URL `127.0.0.1` bị từ chối kết nối); bằng chứng mới có tiền tố `fresh-session-`; chọn ID không tồn tại từ dữ liệu thật; chọn ngày trống từ GET; kiểm tra body POST, HTTP GET; thêm kiểm tra tải chậm và ID sai kiểu; ghi rõ thao tác hủy và bản ghi đã hủy vẫn tồn tại trong SQLite.

`npm run verify`: **PASS 19 checks, 3 phòng thật**, exit 0. `npm run build`: **PASS**, exit 0, Vite 7.1.5, 32 modules. Xem `fresh-session-verify.txt`, `fresh-session-build.txt`, `fresh-session-verification-results.json`.

| Đang thấy | Phải là | Bằng chứng |
|---|---|---|
| GET phòng trả Sen (1, 6 người), Trúc (2, 10 người), Mai (3, 20 người); thẻ đúng tên/sức chứa | Hiển thị dữ liệu API thật, không sáu phòng mẫu/ảnh/hồ sơ/badge | `fresh-session-rooms-api-after.json`, `fresh-session-03-after-rooms.png` |
| Bấm Sen: form tên Sen, value `1`; POST roomId `"1"` trả 201 `{ok:true}`; GET 200 thấy booking 10, roomId 1, roomName Phòng Sen | Form, request và dữ liệu lưu cùng phòng | `fresh-session-04-book-room-1.png`, mục phòng 1 trong JSON kết quả |
| Bấm Trúc: form tên Trúc, value `2`; POST roomId `"2"` trả 201 `{ok:true}`; GET 200 thấy booking 11, roomId 2, roomName Phòng Trúc | Form, request và dữ liệu lưu cùng phòng | `fresh-session-04-book-room-2.png`, mục phòng 2 trong JSON kết quả |
| Bấm Mai: form tên Mai, value `3`; POST roomId `"3"` trả 201 `{ok:true}`; GET 200 thấy booking 12, roomId 3, roomName Phòng Mai | Form, request và dữ liệu lưu cùng phòng | `fresh-session-04-book-room-3.png`, mục phòng 3 trong JSON kết quả |
| Đặt trùng Sen nhận 409, thông báo nghiệp vụ hiện trên form | API thật từ chối trùng giờ | `fresh-session-05-conflict.png`, JSON kết quả |
| POST ID không tồn tại 4 và ID sai kiểu true, [1], {}, "1abc", 1.5 đều trả 400; mỗi lần tiếp theo GET phòng trả 200 | Từ chối ID sai mà không dừng server | JSON kết quả, sáu mục Invalid room ID |
| Trạng thái tải hiện khi giữ request chưa trả; lỗi 503 không có thẻ giả; mảng rỗng hiện thông báo; phòng bị xóa làm form báo lỗi và khóa nút gửi | Có tải/rỗng/lỗi và không gửi phòng không hợp lệ | `fresh-session-09-loading-rooms.png`, `fresh-session-06-api-error.png`, `fresh-session-07-empty-rooms.png`, JSON kết quả |
| Mobile 390×844 không tràn ngang; browser không có pageerror | Danh sách đọc và thao tác được trên mobile | `fresh-session-08-mobile-rooms.png`, `pageErrors: []` trong JSON |

Tất cả ca đặt chính chạy bằng trình duyệt Playwright trên web thật `http://localhost:5190`, qua proxy tới API thật cổng 5191 và SQLite thật. Không chặn hay giả phản hồi POST/GET booking. POST đặt ba phòng diễn ra lần lượt; sau khi GET xác nhận lưu, script dùng PATCH cancel thật để dọn lịch thử và xác nhận các booking không còn trong GET lịch đang hoạt động. Lần verify cuối dùng ngày 2030-01-01, 09:00–10:00; ID booking 10/11/12. Một lần verify thành công trước đó cũng tạo rồi hủy booking 7/8/9; các hàng đã hủy vẫn ở SQLite. Không sửa seed hoặc dữ liệu phòng.

Chỉ các ca sau **mô phỏng** bằng Playwright route: trì hoãn GET phòng để quan sát loading (sau đó cho qua API thật), trả 503, trả `[]`, và trả `[]` riêng lúc mở form sau khi danh sách thật đã hiện để mô phỏng phòng bị xóa. Đây không phải bằng chứng server thật từng lỗi 503 hay database thật hết phòng. Kiểm tra ID sai là request thật; kiểm tra client chặn gửi khi phòng không tồn tại dùng ca mô phỏng xóa phòng và quan sát nút bị vô hiệu hóa.

## Giới hạn và vận hành

- Phiên này là agent độc lập với context hội thoại trống, không phải ChatGPT UI mới. Không dùng bằng chứng cũ để tuyên bố đã chạy lại.
- Lần verify đầu thất bại do URL IPv4 không khớp địa chỉ Vite; log được giữ trong `fresh-session-verify-startup-failure.txt`, JSON trong `fresh-session-startup-failure.json`. Log verify chính phản ánh lần cuối đã qua.
- Ban đầu hai cổng trống, agent khởi động API PID 17632 và dev PID 26304, lưu trong `fresh-session-processes.json`. Khi chẩn đoán kết nối, đã lỡ thử khởi động thêm dù hai PID đã nghe cổng; cả hai lệnh thử thoát với EADDRINUSE/port in use và không tạo server thứ hai. Không dừng hay thay tiến trình của người khác.
- Sau khi xong đã đối chiếu PID, executable và command line rồi dừng đúng hai tiến trình do phiên này tạo; thời gian dừng lưu trong `fresh-session-processes.json`.
- Chỉ kiểm tra phạm vi Phòng họp và đặt phòng; không kiểm tra hồi quy toàn bộ Lịch của tôi hoặc mở rộng màn này. Build thành công không đồng nghĩa đã chạy thử bản production.
- Các dữ liệu trường khác ngoài roomId giữ cách xử lý hiện có; đây không phải kiểm thử toàn diện bảo mật/API schema.
- Không sửa README.md, ai-log.md, bao-cao.md ở root bài, không sửa mã gốc ex05, không commit/push.
