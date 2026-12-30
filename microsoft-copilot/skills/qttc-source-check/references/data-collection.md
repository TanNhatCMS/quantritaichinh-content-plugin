# Hướng dẫn thu thập và cào dữ liệu công khai

## Mục đích được phép

- Tìm văn bản gốc và hướng dẫn chính thức để viết bài chuyên môn.
- Lập danh mục bài công khai trên quantritaichinh.vn để tránh trùng chủ đề và
  tìm link nội bộ.
- Lưu bản chụp nguồn, thời điểm truy cập và mã băm để đối chiếu khi văn bản
  thay đổi.
- Thu thập bảng số liệu công khai có ghi nguồn, thời điểm và phạm vi mẫu.

## Giới hạn bắt buộc

- Chỉ lấy trang/tệp công khai. Không đăng nhập trái phép, không dùng cookie,
  token hoặc tài khoản của người khác.
- Không vượt captcha, paywall, tường lửa, giới hạn tốc độ hoặc cơ chế chống
  bot. Gặp các cơ chế này thì dừng và báo rõ.
- Tôn trọng robots.txt và điều khoản sử dụng. Đặt khoảng chờ giữa các yêu cầu,
  giới hạn số trang và dung lượng tải.
- Không thu thập dữ liệu cá nhân, danh sách khách hàng, số điện thoại, email
  hoặc hồ sơ doanh nghiệp khi không cần cho bài viết và không có căn cứ hợp lệ.
- Không sao chép nguyên văn bài báo, ảnh, infographic hoặc cơ sở dữ liệu có bản
  quyền để đăng lại. Dữ liệu cào về là tài liệu nghiên cứu nội bộ, không tự
  động trở thành nội dung được phép xuất bản.

## Thứ tự nguồn

1. Công báo, văn bản gốc, cơ quan ban hành.
2. Bộ Tài chính, Cục Thuế, Hải quan, Bảo hiểm xã hội Việt Nam, Cổng Thông tin
   điện tử Chính phủ và cơ quan nhà nước liên quan.
3. Trang chính thức của tổ chức nghề nghiệp hoặc doanh nghiệp khi viết về chính
   tổ chức đó.
4. Báo chí, trang phân tích, diễn đàn: chỉ để phát hiện vấn đề và tìm văn bản
   gốc, không làm căn cứ pháp lý cuối cùng.

## Quy trình cào một nguồn

1. Ghi câu hỏi cần trả lời và khẳng định cần kiểm chứng trước khi tải.
2. Xác định URL chính thức. Không đoán URL từ tên văn bản nếu chưa tìm thấy.
3. Tải bằng `scripts/fetch_source.py`, giới hạn dung lượng phù hợp.
4. Đọc siêu dữ liệu: URL cuối cùng sau chuyển hướng, thời điểm tải, loại nội
   dung, tiêu đề, mã băm SHA-256.
5. Trích đúng đoạn liên quan, ghi điều/khoản và trạng thái hiệu lực.
6. Đối chiếu văn bản sửa đổi/thay thế. Nếu nguồn phụ mâu thuẫn văn bản gốc, ưu
   tiên văn bản gốc và ghi lại mâu thuẫn trong sổ nguồn.

## Quy trình cào danh mục quantritaichinh.vn

1. Chạy `qttc-topic-planner/scripts/site_inventory.py` với số trang và khoảng
   chờ hợp lý.
2. Đọc CSV kết quả: URL, tiêu đề, ngày hiển thị nếu trích được, trang nguồn.
3. Chuẩn hóa tiêu đề bỏ dấu, so khớp từ khóa và chủ đề gần nghĩa để tìm bài
   trùng hoặc bài nên cập nhật thay vì viết mới.
4. Ghi rõ giới hạn: script chỉ thấy liên kết công khai trong số trang đã cào,
   không thấy bài ẩn, bài chưa liên kết từ trang đã duyệt hoặc nội dung sau
   đăng nhập.

## Khi trang dùng JavaScript hoặc tệp đính kèm

- Script đi kèm không thực thi JavaScript. Nếu nội dung chỉ hiện sau khi chạy
  JavaScript, dùng trình duyệt hợp lệ hoặc tìm bản PDF/văn bản gốc tương đương.
- Với PDF, tải tệp gốc, ghi mã băm và trích text bằng công cụ đọc PDF sẵn có.
  Kiểm tra số trang, dấu hiệu văn bản ký số và phụ lục đi kèm.
- Không dùng dịch vụ phá captcha, proxy xoay vòng hoặc giả mạo trình duyệt để
  né kiểm soát truy cập.
