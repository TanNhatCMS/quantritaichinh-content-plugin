---
name: qttc-source-check
description: Thu thập, cào và kiểm chứng dữ liệu công khai cho bài viết quantritaichinh.vn từ văn bản pháp luật, cơ quan nhà nước và trang chính thức. Dùng khi người dùng yêu cầu tìm nguồn, cào data, tải văn bản, lập sổ nguồn, kiểm tra số hiệu văn bản/điều khoản/hạn nộp/mức phạt, hoặc rà soát một bản nháp trước khi đăng.
license: MIT
compatibility: Script tải nguồn cần Python 3 hoặc Node.js 18+ và quyền truy cập mạng tới trang công khai; không có script vẫn dùng được bằng công cụ duyệt web.
---

# Thu thập và kiểm chứng nguồn

Đọc `references/data-collection.md` trước khi cào dữ liệu. Đọc
`references/source-ledger.md` khi lập sổ nguồn cho một bài viết.

## Nguyên tắc

- Chỉ thu thập dữ liệu công khai, đúng mục đích biên tập và trong giới hạn điều
  khoản sử dụng, robots.txt, tốc độ truy cập hợp lý của trang nguồn.
- Không đăng nhập bằng tài khoản của người khác, không vượt captcha, paywall,
  tường lửa, giới hạn truy cập hoặc cơ chế chống bot. Không thu thập dữ liệu cá
  nhân không cần thiết.
- Nguồn pháp lý theo thứ tự ưu tiên: Công báo/văn bản gốc, cơ quan ban hành,
  Bộ Tài chính, Cục Thuế, Cổng Thông tin điện tử Chính phủ, cơ quan nhà nước
  liên quan. Báo chí và trang phân tích chỉ dùng để phát hiện vấn đề, không làm
  căn cứ pháp lý cuối cùng.
- Không sao chép bài báo, hình ảnh hoặc bảng dữ liệu có bản quyền vào bài đăng.
  Trích điều luật ngắn gọn khi cần và dẫn đúng văn bản.

## Quy trình

1. Lập danh sách khẳng định cần kiểm chứng: số hiệu, điều/khoản, hiệu lực, hạn
   nộp, ngưỡng, thuế suất, biểu mẫu, mức phạt và điều khoản chuyển tiếp.
2. Tìm văn bản gốc. Nếu môi trường chạy được script và URL công khai rõ ràng,
   dùng `scripts/fetch_source.py` (Python) hoặc `scripts/fetch_source.mjs` (Node.js 18+), hay launcher `scripts/fetch_source.sh` / `scripts/fetch_source.ps1` / `scripts/fetch_source.cmd` tự chọn runtime để tải một trang/tệp, trích tiêu đề, văn bản,
   siêu dữ liệu và mã băm SHA-256 phục vụ đối chiếu. Script kiểm tra robots.txt
   đối với HTML, giới hạn dung lượng và không thực thi JavaScript.
3. Đối chiếu từng khẳng định với đoạn nguồn tương ứng. Ghi trạng thái: đã kiểm
   chứng, chỉ có nguồn phụ, chưa tìm thấy, hoặc nguồn mâu thuẫn.
4. Kiểm tra văn bản sửa đổi, thay thế, hết hiệu lực và hướng dẫn chuyển tiếp.
   Một văn bản đúng số hiệu nhưng đã hết hiệu lực vẫn là căn cứ sai cho bài mới.
5. Trả sổ nguồn và danh sách điểm phải sửa/gắn cờ trong bản nháp. Không tự điền
   số liệu còn thiếu bằng suy đoán.

## Công cụ đi kèm

```bash
./scripts/fetch_source.sh "https://example.gov.vn/van-ban" --output-dir sources --max-bytes 5000000
```

Script chỉ tải URL người dùng hoặc quy trình nghiên cứu đã xác định. Không dùng
script để quét hàng loạt trang, né giới hạn truy cập hoặc thu thập dữ liệu cá
nhân. Nếu trang yêu cầu đăng nhập/captcha hoặc robots.txt không cho phép, dừng
và báo rõ thay vì tìm cách vòng qua.
