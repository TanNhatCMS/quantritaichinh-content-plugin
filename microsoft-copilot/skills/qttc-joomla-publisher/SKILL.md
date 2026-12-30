---
name: qttc-joomla-publisher
description: Chuẩn bị bài viết quantritaichinh.vn sẵn sàng đăng Joomla, gồm tiêu đề, slug, meta description, chuyên mục, thẻ, link nội bộ, ảnh đại diện, CTA, HTML sạch và kiểm tra trước đăng. Dùng khi người dùng yêu cầu xuất bản nháp để đăng, chuyển Markdown thành HTML Joomla, rà soát SEO biên tập hoặc kiểm tra bài đã viết.
license: MIT
compatibility: Script kiểm tra bản nháp cần Python 3 hoặc Node.js 18+; không có script vẫn kiểm tra thủ công theo checklist trong skill.
---

# Chuẩn bị bài đăng Joomla

Đọc `assets/article-template.md` khi tạo bản nháp mới. Chỉ chuẩn bị nội dung;
không tự đăng, sửa hoặc xóa bài trên site thật khi người dùng chưa yêu cầu rõ
và chưa cấp quyền truy cập phù hợp.

## Quy trình

1. Kiểm tra bài có đủ: tiêu đề không giật tít, mở bài trả lời ngay, căn cứ văn
   bản, bảng/ví dụ/checklist khi phù hợp, kết luận, một CTA, dòng cập nhật và
   disclaimer.
2. Tạo slug tiếng Việt không dấu, ngắn, chứa từ khóa chính, không chứa ngày
   tháng trừ khi bài gắn với một mốc chính sách cụ thể.
3. Viết meta description khoảng 140–160 ký tự, nêu vấn đề và lợi ích thực tế,
   không hứa hẹn kết quả thuế.
4. Chọn một chuyên mục chính và tối đa 5 thẻ. Gợi ý 2–3 link nội bộ thật trên
   quantritaichinh.vn; nếu chưa kiểm chứng URL tồn tại, ghi “cần kiểm tra link”
   thay vì bịa đường dẫn.
5. Ảnh đại diện phải tự tạo, tự chụp hoặc có quyền sử dụng, host trên site,
   có alt text mô tả đúng nội dung. Không hotlink ảnh báo chí hoặc ảnh từ trang
   nguồn pháp luật.
6. Khi xuất HTML, dùng thẻ ngữ nghĩa đơn giản: h2, h3, p, ul, ol, table, strong,
   em, a. Không chèn script, iframe lạ, style nội tuyến không cần thiết hoặc
   liên kết ẩn.
7. Nếu có tệp Markdown và môi trường chạy được script, chạy
   `scripts/validate_article.py` (Python) hoặc `scripts/validate_article.mjs` (Node.js 18+), hay launcher `scripts/validate_article.sh` / `scripts/validate_article.ps1` / `scripts/validate_article.cmd` tự chọn runtime để kiểm tra siêu dữ liệu, độ dài, tiêu đề mục,
   CTA, disclaimer và cụm từ rủi ro. Script chặn bản nháp còn thẻ
   `[CẦN BỔ SUNG]`, `[CẦN KIỂM TRA HIỆU LỰC]` hoặc `[CẦN XÁC MINH]`. Kết quả
   script là kiểm tra hình thức, không thay thế kiểm chứng pháp lý.

## Đầu ra

Giao khối thông tin đăng bài, nội dung Markdown hoặc HTML theo yêu cầu, danh
sách link nội bộ/ảnh cần chuẩn bị và ghi chú biên tập không đăng.
