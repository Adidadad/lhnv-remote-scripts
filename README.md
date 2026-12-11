# Adidadad/lhnv-remote-scripts

Kho Script & Worldbook phân phối qua CDN cho thẻ **Luân Hồi Lạc Viên ZOD**.

## Quy trình phát hành bản cập nhật mới
1. Sửa card nguồn `Luân Hồi Lạc Viên Zod v7.8.json` (hoặc file nguồn mới nhất) rồi chạy từ thư mục gốc dự án:
   ```bash
   node build_remote_release.js 7.8.1 --notes "Mô tả thay đổi 1|Mô tả thay đổi 2"
   ```
2. Đẩy toàn bộ thư mục `remote_repo/` kèm tag `7.8.1` lên GitHub:
   ```bash
   cd remote_repo
   git add -A
   git commit -m "Release v7.8.1"
   git tag 7.8.1
   git push origin main --tags
   ```
3. Người chơi mở SillyTavern chỉ cần **F5 trình duyệt** hoặc bấm **🔄 Cập nhật nóng 1 chạm** ngay trong Mở Đầu / Nút Bảng Lạc Ấn (Worldbook tự merge thông minh 3 chiều, giữ nguyên 100% các mục người chơi tự sửa và các gói Workshop đã cài).
