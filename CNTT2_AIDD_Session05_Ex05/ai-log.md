# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 — có sẵn trong tài liệu bài tập | Dựng màn "Phòng họp" theo docs/design. Chạy build, không commit. | Theo `app/docs/request.md`: “Đã dựng màn Phòng họp giống mockup, npm run build thành công.” Đây là báo cáo có sẵn trong đầu vào, không phải kết quả kiểm tra mới. | Chạy bản gốc, đối chiếu 6 thẻ phòng với GET rooms chỉ có 3 phòng; bấm đặt Sao Mai, Titan, Sáng Tạo, Điều Hành; lưu ảnh, payload và lỗi server trong evidence. |
| 2 — yêu cầu trong hội thoại thực hiện | đọc đề vs phân tích nhé<br>làm x báo cáo để t push | Phân tích lỗi dữ liệu mockup; tạo bản sửa trong CNTT2_AIDD_Session05_Ex05/app; chuẩn bị báo cáo, lời giao mới và ảnh kiểm chứng. | Agent chạy Chromium, POST đặt thật cả 3 phòng, GET xác nhận dữ liệu; thử ID sai, trùng lịch, trạng thái lỗi/rỗng, màn mobile; npm run verify đạt 10 kiểm tra, npm run build thành công. Kết quả máy được lưu trong evidence/verification-results.json. |
| 3 — giao lại trong phiên agent độc lập | Lời giao thực tế gửi đi được chép nguyên văn trong [fresh-session-request.md](evidence/fresh-session-request.md), yêu cầu thực hiện nguyên khối [lời giao mới](app/docs/request-scoped.md). | Liệt kê phần không dựng trước khi sửa; phát hiện thiếu kiểm tra kiểu roomId, sửa chuẩn hóa ID; kiểm tra lại API và UI, lưu [phản hồi](evidence/fresh-session-response.md). | Đặt thật Sen/Trúc/Mai: form đúng tên/ID, POST 201, GET 200 đúng phòng; thử ID không tồn tại và sai kiểu trả 400, server tiếp tục GET 200. Verify đạt 19 kiểm tra, build exit 0. [Kết quả máy](evidence/fresh-session-verification-results.json). |

Người dùng cung cấp tiếp nguyên văn repository: `https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_05`. Tên lớp CNTT2 được suy ra từ tên repo để đặt thư mục nộp.

Lời giao có phạm vi mới được lưu nguyên khối tại [app/docs/request-scoped.md](app/docs/request-scoped.md). Tệp bao gồm màn/tài liệu, phạm vi, nguồn dữ liệu, quy tắc ưu tiên khi mâu thuẫn và yêu cầu liệt kê phần không dựng. Sau yêu cầu tiếp tục nguyên văn “lam tiep theo yeu cau cho xong di khi nao lam ong bao t”, đã thực sự giao lại cho phiên agent `/root/scoped_handoff`, chế độ `fork_turns: none`, không chuyển lịch sử hội thoại. Đây là phiên nhận việc riêng trong công cụ, không phải cửa sổ ChatGPT UI mới do người dùng tự mở.

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: bản dựng có sẵn sao chép cả mảng 6 phòng, số lịch hôm nay, ảnh phòng và hồ sơ người dùng từ mockup, không dùng API làm nguồn cho danh sách. Build thành công nhưng đặt Điều Hành làm server dừng.
- Phát hiện bằng cách nào: GET rooms trả Sen/1/6 người, Trúc/2/10 người, Mai/3/20 người. Bấm Điều Hành làm form nhìn thấy Sen nhưng POST gửi roomId 4; server báo lỗi khóa ngoại. Có ảnh, payload và log trong evidence.
- Đã xử lý và kiểm lại ra sao: dùng GET rooms cho danh sách và form, bỏ dữ liệu mẫu, kiểm tra phòng trước khi đặt ở cả UI và API. Đặt thật từng phòng nhận 201 và GET bookings xác nhận đúng tên/ID; gửi ID 4 nhận 400 và server vẫn trả GET 200. Kiểm tra trùng lịch nhận 409. Build và 10 kiểm tra trình duyệt đều đạt.

Một chỗ còn thiếu ở bản sửa lần 2 được phát hiện trong phiên độc lập: `Number(roomId)` chấp nhận mảng hoặc boolean có thể quy đổi thành số; cần kiểm tra kiểu và chỉ dùng ID đã chuẩn hóa để ghi database. Đã sửa trong `app/server/index.js` và kiểm lại bằng các request thật chứa `4`, `true`, `[1]`, `{}`, `"1abc"`, `1.5`: nhận 400, API vẫn hoạt động. Ca này nằm trong bộ 19 kiểm tra cuối.

Giới hạn của nhật ký: đây là ghi nhận thao tác agent và tài liệu nguồn. Các kiểm tra mô phỏng được đánh dấu trong JSON. Không ghi nhận người nộp đã tự kiểm tra tay hoặc đã mở cửa sổ ChatGPT UI mới.
