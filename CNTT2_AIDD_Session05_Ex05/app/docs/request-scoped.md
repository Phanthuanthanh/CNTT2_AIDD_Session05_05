# Lời giao mới — dùng cho hội thoại mới

```text
Sửa màn "Phòng họp" của bài S05 Ex05 trong app/.

1. Màn và tài liệu: đọc docs/request.md để biết lời giao cũ, docs/design/README.md, docs/design/phong-hop-v2.png và docs/design/phong-hop-v2.html để tham khảo bố cục. Đọc src/Rooms.jsx, src/main.jsx, src/BookingForm.jsx và API trong server/ trước khi sửa.

2. Phạm vi: màn Phòng họp chỉ hiển thị danh sách phòng, tên, sức chứa và nút "Đặt phòng này". Bấm nút của phòng nào phải mở form đặt có sẵn đúng ID và tên phòng đó. Dùng luồng form đặt hiện có; không tự thêm tính năng từ mockup. Bỏ nội dung mẫu đang lọt vào sản phẩm. Giữ các màn có sẵn ngoài phạm vi, không mở rộng Lịch của tôi. Có trạng thái đang tải, rỗng và lỗi API; không thay dữ liệu thật bằng dữ liệu mẫu khi lỗi. Kiểm tra ID phòng hợp lệ trước khi gửi; API phải từ chối ID không tồn tại bằng lỗi 4xx mà không làm server dừng.

3. Nguồn dữ liệu: lấy danh sách phòng, id, name và capacity từ GET /api/rooms. Gửi đặt phòng qua POST /api/bookings của API thật; kiểm tra kết quả lưu qua GET /api/bookings. Không hardcode danh sách, không đổi dữ liệu phòng trong database cho khớp mockup, không dùng API giả cho các ca đặt phòng chính.

4. Khi mâu thuẫn: quy tắc nghiệp vụ của đề bài quyết định phạm vi và hành vi; API thật quyết định ID, tên và sức chứa. Mockup chỉ hướng dẫn hình thức trình bày. Nếu mockup có chi tiết không thuộc phạm vi hoặc API không cung cấp dữ liệu thì bỏ chi tiết đó và nêu rõ, không suy đoán hay tự mở rộng chức năng.

Trước khi sửa, liệt kê cụ thể phần sẽ không dựng. Sau khi sửa, chạy web và đặt thử lần lượt tất cả phòng API trả về, kiểm tra form chọn đúng phòng, request gửi đúng roomId, API trả thành công và dữ liệu đã lưu đúng phòng. Thử ID không tồn tại để xác nhận server còn hoạt động. Chạy npm run build; lưu ảnh, kết quả API và bảng Đang thấy / Phải là / Bằng chứng trong evidence/ và báo cáo. Báo cáo rõ kiểm tra nào dùng API thật và kiểm tra nào mô phỏng lỗi. Không commit hoặc push.
```

Lời giao này đã được giao lại cho phiên agent độc lập `/root/scoped_handoff`, không chuyển lịch sử chat (`fork_turns: none`). Lời giao gửi đi được lưu ở [fresh-session-request.md](../../evidence/fresh-session-request.md), phản hồi ở [fresh-session-response.md](../../evidence/fresh-session-response.md). Đây là phiên nhận việc riêng trong công cụ, không phải cửa sổ ChatGPT UI mới do người dùng tự mở.
