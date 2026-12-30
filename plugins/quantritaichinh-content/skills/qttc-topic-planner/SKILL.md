---
name: qttc-topic-planner
description: Lên kế hoạch chủ đề và lịch đăng bài cho quantritaichinh.vn về thuế, kế toán, quản trị tài chính, nhà thầu và nhân sự. Dùng khi người dùng hỏi nên viết gì, xin danh sách chủ đề, lịch nội dung, kiểm tra trùng bài đã đăng, cào danh mục bài công khai trên quantritaichinh.vn, hoặc chọn bài tiếp theo theo mùa quyết toán và hạn nộp thuế.
license: MIT
compatibility: Script kiểm tra trùng bài cần Python 3 hoặc Node.js 18+ và quyền truy cập mạng tới trang công khai quantritaichinh.vn; không có script vẫn dùng được bằng công cụ duyệt web.
---

# Lên chủ đề cho Quản Trị Tài Chính

Đọc `references/topic-backlog.md` khi cần backlog 41 chủ đề và nhịp đăng đã đề
xuất. Backlog là điểm bắt đầu, không phải lịch cứng: luôn đối chiếu thời điểm
hiện tại, văn bản mới và bài đã đăng.

## Quy trình

1. Xác định khoảng thời gian, số bài, đối tượng đọc và mảng dịch vụ cần ưu tiên.
   Nếu người dùng không nói rõ, mặc định lên kế hoạch 4 tuần, 2 bài/tuần trong
   mùa quyết toán và 1 bài/tuần ngoài mùa quyết toán.
2. Kiểm tra trùng lặp trước khi đề xuất:
   - Ưu tiên danh sách bài người dùng cung cấp hoặc dữ liệu quản trị site.
   - Nếu cần dữ liệu công khai hiện tại và môi trường có quyền chạy script,
     dùng `scripts/site_inventory.py` (Python) hoặc `scripts/site_inventory.mjs` (Node.js 18+), hay launcher `scripts/site_inventory.sh` / `scripts/site_inventory.ps1` / `scripts/site_inventory.cmd` tự chọn runtime để thu thập URL, tiêu đề và ngày hiển thị
     từ các trang công khai cùng tên miền. Script tôn trọng robots.txt, giới
     hạn số trang và khoảng chờ; không đăng nhập, không vượt captcha/paywall.
   - Nếu không chạy được script, tìm kiếm công khai trên quantritaichinh.vn và
     ghi rõ phạm vi đã kiểm tra. Không khẳng định “chưa có bài” nếu chỉ mới xem
     trang chủ hoặc một chuyên mục.
3. Chấm mỗi chủ đề theo bốn tiêu chí: nhu cầu thực tế của người đọc, tính thời
   sự/hạn nộp, khả năng dẫn về một trong ba mảng dịch vụ, và rủi ro pháp lý khi
   viết. Chủ đề rủi ro cao chỉ giữ lại khi có văn bản gốc để kiểm chứng.
4. Loại chủ đề tin tức thị trường, đăng lại báo chí, toàn văn văn bản không
   phân tích, dự thảo trình bày như luật đã ban hành và nội dung lách thuế.
5. Xếp lịch theo hạn nộp và mùa vụ trước, chủ đề evergreen sau. Mỗi bài ghi rõ
   skill sẽ viết, chuyên mục Joomla gợi ý, đối tượng đọc, câu hỏi chính, căn cứ
   cần kiểm chứng và CTA dịch vụ.

## Đầu ra

Trả bảng gồm: thứ tự, chủ đề, lý do viết lúc này, đối tượng, skill phụ trách,
chuyên mục, căn cứ cần kiểm chứng, CTA. Sau bảng, nêu 1 bài nên viết trước và
lý do. Nếu dữ liệu bài cũ chưa đủ để kết luận trùng lặp, ghi rõ giới hạn đó.

## Công cụ đi kèm

```bash
./scripts/site_inventory.sh --start-url https://quantritaichinh.vn --max-pages 80 --delay 1.0 --output inventory.csv
```

Chỉ chạy khi người dùng yêu cầu kiểm tra/cào dữ liệu hoặc việc kiểm tra trùng
lặp cần dữ liệu hiện tại. Đọc kết quả CSV trước khi kết luận; URL không xuất
hiện trong lần cào giới hạn không chứng minh bài không tồn tại.
