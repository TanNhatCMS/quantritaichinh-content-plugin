---
name: qttc-editorial-workflow
description: Điều phối toàn bộ quy trình sản xuất một bài viết cho quantritaichinh.vn từ chọn chủ đề, kiểm chứng nguồn, viết bài chuyên môn, qua cổng kiểm tra, tới gói bản nháp sẵn sàng đăng Joomla. Dùng khi người dùng yêu cầu làm trọn gói một bài, chạy quy trình biên tập, hoặc giao một chủ đề và muốn nhận bài hoàn chỉnh kèm sổ nguồn.
license: MIT
---

# Quy trình biên tập Quản Trị Tài Chính

Đọc `references/prompt-template.md` khi người dùng giao việc mơ hồ hoặc xin mẫu prompt giao việc viết bài.

Skill này điều phối các skill còn lại theo thứ tự cố định và dừng ở các cổng
kiểm tra. Không bỏ qua cổng nào để viết nhanh hơn. Mỗi chặng bàn giao bằng
kết quả ghi rõ, chặng sau chỉ dùng kết quả đó, không suy đoán lại.

## Các chặng

1. **Chọn chủ đề** bằng `qttc-topic-planner`: xác định chủ đề, đối tượng đọc,
   mảng dịch vụ, chuyên mục Joomla và kiểm tra trùng bài đã đăng. Nếu chủ đề
   trùng bài cũ, đề xuất cập nhật bài cũ thay vì viết bài mới và dừng để người
   dùng quyết định.
2. **Kiểm chứng nguồn** bằng `qttc-source-check`: thu thập văn bản gốc, lập sổ
   nguồn ghi số hiệu, điều khoản, ngày hiệu lực và trạng thái kiểm chứng.
   Cổng 1: mọi khẳng định pháp lý dự kiến đưa vào bài phải có nguồn gốc đã
   kiểm chứng. Thiếu căn cứ thì dừng, báo rõ thiếu văn bản nào, không viết
   tiếp bằng nguồn thứ cấp.
3. **Viết bài** bằng skill chuyên môn tương ứng: `qttc-tax-explainer` cho
   thuế, `qttc-accounting-case` cho kế toán, `qttc-finance-manager` cho quản
   trị tài chính và nhà thầu, `qttc-hr-payroll` cho nhân sự và tiền lương.
   Bài viết theo giọng văn mẫu A1: trả lời thẳng trước, căn cứ điều khoản, ví
   dụ số ghi rõ giả định, lỗi thường gặp, checklist, một CTA dịch vụ.
4. **Cổng kiểm tra bốn lớp** trước khi đóng gói:
   - Đối chiếu từng số hiệu văn bản, điều khoản, ngày hiệu lực, mức phạt và
     hạn nộp trong bài với sổ nguồn ở chặng 2; lệch một chỗ là sửa hoặc gỡ
     khẳng định đó.
   - Tính lại mọi ví dụ số; ghi rõ số nào là giả định minh họa.
   - Rà nội dung đăng lại báo chí, hotlink ảnh, cam kết kết quả, hướng dẫn
     lách thuế; có là loại bỏ.
   - Điểm chưa chắc chắn pháp lý phải ghi thành ghi chú biên tập tách riêng,
     không trình bày trong bài như kết luận chắc chắn.

   - Lớp phạm vi: đúng đối tượng, đúng kỳ thuế/kỳ kế toán, đúng loại hình
     doanh nghiệp; không trộn chế độ kế toán hoặc mẫu biểu của kỳ khác.
   - Lớp điểm mù: còn thẻ `[CẦN BỔ SUNG]`, `[CẦN KIỂM TRA HIỆU LỰC]` hay
     `[CẦN XÁC MINH]` nào chưa xử lý, còn dữ liệu định danh thật hay mã giả
     sót trong bản đăng hay không; còn là chưa qua cổng.
   - Thẩm định đối kháng: rà soát lại như người thẩm định độc lập, không tự
     khen bản nháp; xuất bảng vị trí, lỗi nghi ngờ, mức nghiêm trọng, hành
     động kiểm chứng bắt buộc. Kết luận chỉ hai trạng thái: đủ điều kiện đăng
     hoặc tạm dừng để xác minh điểm đỏ.

5. **Đóng gói** bằng `qttc-joomla-publisher`: slug, meta description, chuyên
   mục, thẻ, liên kết nội bộ, CTA, HTML sạch và chạy script kiểm tra bản
   nháp khi môi trường cho phép. Cổng 2: script báo lỗi thì sửa tới khi đạt,
   hoặc báo rõ lỗi còn lại nếu không sửa được.

## Bàn giao

Trả một gói duy nhất gồm:

- Bài viết sẵn sàng đăng kèm siêu dữ liệu xuất bản.
- Sổ nguồn: văn bản, điều khoản, ngày hiệu lực, trạng thái kiểm chứng.
- Ghi chú biên tập tách riêng khỏi nội dung đăng: điểm cần người duyệt quyết
  định, giới hạn kiểm chứng, việc còn thiếu.
- Trạng thái hai cổng kiểm tra và kết quả script kiểm tra bản nháp.
- Biên bản bàn giao ngắn khi bài làm qua nhiều phiên: tên bài và phiên bản,
  nội dung đã chốt, việc còn phải sửa, thẻ chờ xác minh còn tồn. Phiên mới chỉ
  nạp bản nháp mới nhất kèm biên bản này, không nạp lại toàn bộ quá trình.

Không tự đăng bài lên Joomla, không tự gửi bài cho bên thứ ba. Việc đăng là
quyết định của người duyệt sau khi nhận gói bàn giao.
