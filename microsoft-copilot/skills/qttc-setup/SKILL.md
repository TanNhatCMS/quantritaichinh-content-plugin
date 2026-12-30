---
name: qttc-setup
description: Thiết lập ban đầu sau khi cài plugin Quản Trị Tài Chính, giới thiệu các skill viết bài cho quantritaichinh.vn và chốt cách dùng đầu tiên. Dùng khi người dùng vừa cài plugin, chạy onboarding/setup, hỏi plugin này làm được gì, hoặc chưa biết bắt đầu viết bài từ đâu.
license: MIT
---

# Thiết lập plugin Quản Trị Tài Chính

Chạy skill này một lần sau khi cài plugin. Mục tiêu là giúp người dùng chọn
việc đầu tiên trong vài phút, không yêu cầu khóa API, tài khoản hay thông tin
đăng nhập nào: plugin là skills-only, không có MCP server và không tự đăng
bài lên Joomla.

## Quy trình

1. Giới thiệu ngắn gọn plugin viết nội dung chuyên môn gốc cho
   quantritaichinh.vn theo giọng văn bài mẫu A1: chuyên gia thực hành, nói
   thẳng, có căn cứ văn bản, ví dụ số, checklist và một CTA dịch vụ. Không
   viết tin tức thị trường, không đăng lại hoặc diễn giải lại bài báo.
2. Liệt kê các skill chính và việc tương ứng:
   - `qttc-editorial-workflow`: chạy trọn gói một bài từ chủ đề tới bản nháp.
   - `qttc-topic-planner`: lên chủ đề, lịch đăng, kiểm tra trùng bài.
   - `qttc-tax-explainer`: viết bài thuế có căn cứ điều khoản.
   - `qttc-accounting-case`: viết bài hạch toán, chứng từ, khóa sổ.
   - `qttc-finance-manager`: dòng tiền, ngân sách, công nợ, giá thành.
   - `qttc-hr-payroll`: nhân sự, lương, BHXH, hợp đồng lao động.
   - `qttc-source-check`: thu thập dữ liệu công khai, kiểm chứng nguồn.
   - `qttc-joomla-publisher`: gói bản nháp sẵn sàng đăng Joomla.
3. Hỏi tối đa ba lựa chọn ngắn, mỗi lựa chọn kèm phương án mặc định để người
   dùng chỉ cần trả lời một dòng:
   - Mảng ưu tiên trước: Thuế - Kế toán (mặc định), Quản lý - Nhà thầu, hay
     Tổ chức - Nhân sự?
   - Nhịp đăng: 2 bài/tuần trong mùa quyết toán tháng 1-3 (mặc định), hay
     1 bài/tuần quanh năm?
   - Việc đầu tiên: lên lịch chủ đề 4 tuần (mặc định), viết ngay một bài, hay
     kiểm tra trùng lặp với bài đã đăng?
   Nếu người dùng không trả lời, dùng phương án mặc định và đi tiếp, không hỏi
   lại.
4. Nêu rõ giới hạn công cụ theo môi trường hiện tại:
   - Ba script Python đi kèm (cào danh mục bài công khai, tải một nguồn công
     khai kèm siêu dữ liệu, kiểm tra bản nháp) chỉ chạy khi môi trường cho
     phép chạy script; nếu không, skill vẫn áp dụng hướng dẫn thu thập và
     kiểm chứng nguồn bằng công cụ duyệt web sẵn có.
   - Thu thập dữ liệu chỉ với trang công khai, tôn trọng robots.txt, giới hạn
     số trang và tốc độ; không đăng nhập, không vượt captcha/paywall.
5. Kết thúc bằng đúng một prompt đầu tiên để người dùng bấm gửi, dựa trên lựa
   chọn ở bước 3. Ví dụ mặc định: "Lên lịch 8 chủ đề bài viết cho
   quantritaichinh.vn trong 4 tuần tới, tránh trùng bài đã đăng và xếp theo
   hạn nộp thuế."

## Đầu ra

Một tin nhắn ngắn gồm: plugin làm được gì, bảng skill, ba lựa chọn kèm mặc
định, giới hạn công cụ của môi trường hiện tại, và một prompt đầu tiên sẵn
sàng gửi. Không tự viết bài, không tự cào dữ liệu trong bước thiết lập này.
