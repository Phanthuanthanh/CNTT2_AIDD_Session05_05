# Bằng chứng giao lại trong phiên agent độc lập

Phiên nhận việc: `/root/scoped_handoff`. Chế độ `fork_turns: none`: không chuyển lịch sử chat cho agent nhận việc. Đây là phiên agent độc lập trong công cụ, không phải một cửa sổ hội thoại ChatGPT do người dùng tự mở.

## Lời giao gửi nguyên văn

```text
Bạn nhận lời giao mới của bài S05 Ex05 trong phiên độc lập, không nhận lịch sử hội thoại trước. Workspace C:\Users\pc\Downloads\homework-session-05-bank. Chỉ làm trong CNTT2_AIDD_Session05_Ex05/app và evidence. Đọc app/docs/request-scoped.md và thực hiện NGUYÊN KHỐI lời giao ở đó; thư mục app trong lời giao là CNTT2_AIDD_Session05_Ex05/app. Đây là bản có sẵn cần kiểm tra/sửa trong phiên mới, không mặc định đúng. Trước khi sửa, liệt kê phần không dựng vào evidence/fresh-session-response.md, sau đó kiểm tra mã và tài liệu mockup (xem ảnh), chạy web thật, thực hiện npm run verify và npm run build, sửa nếu có lỗi trong phạm vi. Chỉ chính bạn khởi động server/dev nếu cổng 5190/5191 chưa có; lưu PID để tránh dừng nhầm tiến trình. Lưu log mới ở evidence/fresh-session-build.txt và fresh-session-verify.txt, ghi rõ thực tế kiểm tra từng phòng, GET/POST và kiểm tra nào mô phỏng. Nếu scripts/verify có vấn đề gây bằng chứng hiểu nhầm thì sửa có lý do. Đừng sửa ai-log.md, bao-cao.md, README.md ở root bài, đừng commit/push hoặc đụng mã gốc ex05. Phản hồi cuối nêu tệp sửa, kết quả thực tế và hạn chế. Không cần mở chat UI; phiên này phải được mô tả trung thực là phiên agent độc lập với context trống, không nhận là hội thoại ChatGPT UI mới.
```

Lời giao có đủ bốn ý mà agent được yêu cầu đọc và thực hiện nằm ở [request-scoped.md](../app/docs/request-scoped.md). Phản hồi và log được lưu riêng trong cùng thư mục evidence để đối chiếu với lần kiểm tra đầu.
