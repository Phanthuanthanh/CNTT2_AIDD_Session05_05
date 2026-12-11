# CNTT2 — AIDD Session 05 — Ex05

Sửa màn Phòng họp dùng dữ liệu API thật và đặt đúng phòng đã chọn.

- [Báo cáo, bảng đối chiếu và kết quả kiểm tra](bao-cao.md)
- [Nhật ký giao việc theo mẫu](ai-log.md)
- [Lời giao mới để dùng trong hội thoại mới](app/docs/request-scoped.md)
- [Ảnh và bằng chứng API](evidence/)

## Chạy sản phẩm

Yêu cầu Node.js 22.13 trở lên. Trong thư mục `app`:

```powershell
npm ci
npm run server
```

Giữ terminal API chạy, mở terminal thứ hai cũng ở `app`:

```powershell
npm run dev
```

Mở http://localhost:5190. API ở http://localhost:5191/api/rooms. Database SQLite tự tạo từ seed trong `server/db.js` nếu chưa có; danh sách ban đầu gồm Phòng Sen (6 người), Phòng Trúc (10 người), Phòng Mai (20 người).

## Kiểm tra

Giữ cả API và web chạy; terminal thứ ba tại `app`:

```powershell
npx playwright install chromium
npm run verify
npm run build
```

`verify` kiểm tra form chọn đúng phòng, tạo booking thật cho mỗi phòng và đọc lại qua API; các lịch thử được hủy sau khi kiểm tra. Bản ghi đã hủy vẫn còn trong database nhưng không xuất hiện ở danh sách lịch đang hoạt động. Một số ca lỗi/rỗng dùng mô phỏng riêng, được đánh dấu trong JSON. Kết quả và ảnh kiểm tra lại sẽ được cập nhật với tiền tố `fresh-session-` trong `evidence/`; bằng chứng lần đầu được giữ riêng.

Kết quả cuối: **19 kiểm tra đạt**, đặt thật cả 3 phòng thành công và build thành công. Xem [phản hồi phiên nhận việc mới](evidence/fresh-session-response.md) và [kết quả máy](evidence/fresh-session-verification-results.json).

## Đưa lên GitHub

Repository người dùng cung cấp: https://github.com/Phanthuanthanh/CNTT2_AIDD_Session05_05

Bộ bài đặt trong thư mục `CNTT2_AIDD_Session05_Ex05` trên nhánh `submission/session05-ex05` của repository. `node_modules`, `dist` và database cục bộ được loại trừ bằng `.gitignore`.

Sau khi chép thư mục vào repository đã clone, chạy tại thư mục gốc của repository:

```powershell
git add CNTT2_AIDD_Session05_Ex05
git commit -m "Complete Session 05 Ex05"
git push
```

Đã giao lại lời giao mới trong một phiên agent độc lập không nhận lịch sử chat và bổ sung phản hồi thực tế vào ai-log. Hình thức này được ghi rõ trong nhật ký; không ghi nhận là đã mở một cửa sổ ChatGPT UI mới.
