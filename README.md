# Kho Game Học Tập Tiểu Học

Thư viện mini-game HTML5 cho giáo viên và học sinh tiểu học.

## Cách lưu dữ liệu (đã sửa để đồng bộ giữa các máy)

- **Trên Netlify**: game lưu trong *Netlify Blobs* thông qua Netlify Function (`netlify/functions/api.mts`).
  Thêm / sửa / xóa game ở máy nào thì mọi máy khác mở link đều thấy.
- **Chạy cục bộ** (`npm run dev`): dùng server Express (`server.ts`), dữ liệu ở thư mục `data/`.
- Mất mạng: app hiển thị bản lưu gần nhất trên máy (có cảnh báo), không cho ghi.

## Triển khai lên Netlify (làm 1 lần)

1. Đưa **toàn bộ thư mục dự án** lên GitHub (phải có `netlify/functions`).
2. Netlify → *Add new site → Import from Git* → chọn repo → Deploy.
   (Cấu hình đã có sẵn trong `netlify.toml`.)
3. Mở link, bấm mở khóa Chế độ Giáo viên, nhập PIN mặc định `1234`. App sẽ tự nhắc **đổi PIN ngay** (6-20 ký tự, nhập lại 2 lần).
   Đổi lại sau này ở menu *Đổi mã PIN giáo viên*.

> Không kéo-thả riêng thư mục `dist` lên Netlify: cách này không có Function nên không có kho dùng chung.

## Tạo game bằng AI (chỉ giáo viên)

Nút **Tạo bằng AI** trên thanh công cụ: nhập yêu cầu, chọn môn / lớp / kiểu game, AI (Claude) viết game, bạn chơi thử, bấm *Sửa tiếp* để chỉnh, rồi *Dùng game này* để đặt tên và lưu vào kho.

Cài đặt (1 lần):
1. Lấy khóa Gemini miễn phí tại aistudio.google.com/apikey (đăng nhập tài khoản Google).
2. Netlify → *Site configuration → Environment variables* → thêm `GEMINI_API_KEY` = khóa vừa tạo → deploy lại.
3. (Tuỳ chọn) `GEMINI_MODEL` để đổi model, mặc định `gemini-3.8-flash`.

App tự nhận loại khóa: `GEMINI_API_KEY` dùng Gemini; nếu có khóa Claude (`ANTHROPIC_API_KEY` bắt đầu `sk-ant-`) thì dùng được Claude, đặt `AI_PROVIDER=gemini` hoặc `anthropic` để chọn khi có cả hai.
Khóa chỉ nằm trên máy chủ Netlify, trình duyệt không thấy được. Chỉ người đã nhập PIN giáo viên mới gọi được AI.
Gói miễn phí của Google có giới hạn số lần mỗi phút/ngày và có thể dùng nội dung gửi lên để cải thiện sản phẩm: chỉ nhập yêu cầu bài học, không nhập thông tin cá nhân học sinh.
Chạy cục bộ: thêm `GEMINI_API_KEY=...` vào file `.env` hoặc biến môi trường trước khi `npm run dev`.

## Phân quyền

- Học sinh: xem và chơi game, đếm lượt chơi. Không có nút tải về, và danh sách game gửi cho học sinh không kèm mã nguồn (chỉ tải mã của game khi bấm chơi). Mục Yêu thích lưu riêng trên từng máy.
- Giáo viên (nhập PIN): thêm, sửa, xóa, nhập file sao lưu, khôi phục game mẫu.

## Giới hạn

- Mỗi game (file HTML) nên dưới khoảng 5MB (giới hạn của Netlify Function là 6MB mỗi lần gửi).
  Ảnh, âm thanh nhúng dạng base64 nên nén nhỏ lại.
- Gói Netlify miễn phí đủ cho một lớp / một trường nhỏ.
