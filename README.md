# Kho Prompt — Google Sheet Sync (Vercel + GAS)

Web App hệ thống hóa, tìm kiếm nhanh (`Ctrl + K`), điền biến `{{...}}` và đồng bộ 2 chiều với Google Sheet dành cho 2 người sử dụng.

## Cấu trúc thư mục
- `prompts-template.csv`: File 6 cột tiêu đề chuẩn (`id,title,tags,prompt_content,owner,updated_at`).
- `gas/Code.gs`: Mã nguồn Google Apps Script API đọc/ghi trực tiếp vào tab `Prompts` (hỗ trợ tách `READ_KEY` công khai cho bạn bè đọc và `WRITE_KEY` để máy chủ kiểm tra quyền ghi khi quản lý).
- `web/`: Mã nguồn Frontend React + Vite + Tailwind CSS.

## Bước 1: Chuẩn bị Google Sheet & Deploy GAS
1. Mở Google Sheet (ở tài khoản Google còn dung lượng Drive, đã share Editor cho 2 người).
2. Vào **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Dán toàn bộ nội dung file `gas/Code.gs` vào (lần chạy đầu sẽ tự tạo tab `Prompts` và 6 cột tiêu đề nếu chưa có).
4. Bấm **Triển khai (Deploy) → Tạo bản triển khai mới (New deployment)**:
   - Loại: **Ứng dụng web (Web app)**
   - Thực thi dưới danh nghĩa: **Tôi (Me)**
   - Người có quyền truy cập: **Bất kỳ ai (Anyone)**
5. Copy link Web App (`/exec`) dán vào nút **Kết nối Sheet / Cài đặt** trên web.

## Bước 2: Chạy thử trên máy (Local)
```bash
cd "Kho Prompt/web"
npm install
npm run dev
```

## Bước 3: Đưa lên Vercel (Khi đã chốt xong giao diện)
1. Đẩy thư mục `Kho Prompt/web` lên GitHub hoặc chạy `npx vercel` trong `Kho Prompt/web`.
2. Trên Vercel:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - (Tùy chọn) Thêm biến môi trường `VITE_GAS_URL` = link `/exec` để máy thứ 2 mở lên tự đồng bộ ngay không cần dán lại link.
