# Quản Trị Tài Chính — plugin viết nội dung

Plugin skills-only cho ChatGPT/Codex, dùng để lên chủ đề, thu thập và kiểm
chứng nguồn công khai, viết bài chuyên môn gốc cho
[quantritaichinh.vn](https://quantritaichinh.vn) và chuẩn bị bản nháp sẵn sàng
đăng Joomla.

Giọng văn chuẩn lấy từ bài mẫu A1 đã duyệt ngày 30/12/2026: chuyên gia thực
hành, nói thẳng, không dùng “anh/chị”, không giật tít, có căn cứ văn bản, bảng
tình huống, ví dụ số, checklist, FAQ khi cần và một CTA dịch vụ.

## Skill trong plugin

| Skill | Việc làm |
|---|---|
| `qttc-setup` | Thiết lập ban đầu sau khi cài, giới thiệu skill và chốt việc đầu tiên. |
| `qttc-editorial-workflow` | Điều phối quy trình biên tập trọn gói: chủ đề, nguồn, viết, cổng kiểm tra, đóng gói. |
| `qttc-topic-planner` | Lên chủ đề/lịch đăng, kiểm tra trùng bài, cào danh mục bài công khai trong giới hạn. |
| `qttc-tax-explainer` | Viết bài thuế có căn cứ điều khoản, ví dụ số, bảng tình huống và checklist. |
| `qttc-accounting-case` | Viết bài hạch toán, chứng từ, bút toán, khóa sổ và báo cáo tài chính. |
| `qttc-finance-manager` | Viết bài dòng tiền, ngân sách, công nợ, giá thành nhà thầu, KPI và kiểm soát nội bộ. |
| `qttc-hr-payroll` | Viết bài nhân sự, lương, BHXH, hợp đồng lao động và thuế TNCN từ tiền lương. |
| `qttc-source-check` | Cào một nguồn công khai, lập sổ nguồn và kiểm chứng khẳng định pháp lý. |
| `qttc-joomla-publisher` | Chuẩn bị slug, meta, chuyên mục, thẻ, link nội bộ, CTA, HTML sạch và kiểm tra bản nháp. |

## Tools hỗ trợ cào dữ liệu

Plugin có ba script Python dùng thư viện chuẩn, không cần cài thêm gói:

1. Cào danh mục bài công khai để kiểm tra trùng chủ đề:

   ```bash
   python3 skills/qttc-topic-planner/scripts/site_inventory.py \
     --start-url https://quantritaichinh.vn \
     --max-pages 80 --delay 1.0 --output inventory.csv
   ```

2. Tải một nguồn công khai và lưu siêu dữ liệu kiểm chứng:

   ```bash
   python3 skills/qttc-source-check/scripts/fetch_source.py \
     "https://example.gov.vn/van-ban" \
     --output-dir sources --max-bytes 5000000
   ```

3. Kiểm tra hình thức bản nháp Markdown:

   ```bash
   python3 skills/qttc-joomla-publisher/scripts/validate_article.py bai-viet.md
   ```

Giới hạn an toàn: chỉ dữ liệu công khai; tôn trọng robots.txt; giới hạn số
trang, dung lượng và tốc độ; không đăng nhập, không vượt captcha/paywall, không
thu thập dữ liệu cá nhân không cần thiết, không sao chép bài báo để đăng lại.
Hướng dẫn đầy đủ nằm trong
`skills/qttc-source-check/references/data-collection.md`.

## Cài đặt

### Cách nhanh nhất: ném prompt cho Codex tự cài

Dán prompt sau vào Codex desktop hoặc Codex CLI trên máy có khóa SSH GitHub
với quyền đọc repo private:

```text
Hãy cài plugin Quản Trị Tài Chính từ repo GitHub
phu-nam-hai-jsco/quantritaichinh-content-plugin. Chạy lần lượt:
1. codex plugin marketplace add git@github.com:phu-nam-hai-jsco/quantritaichinh-content-plugin.git --ref main
2. codex plugin add quantritaichinh-content@quantritaichinh
3. codex plugin list --marketplace quantritaichinh --json
Chỉ báo đã cài xong khi kết quả bước 3 cho thấy plugin installed=true và
enabled=true. Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo private,
hãy dừng và báo đúng lỗi, không tự đổi sang repo khác.
```

Prompt này chạy được vì repo đã có sẵn marketplace tại
`.agents/plugins/marketplace.json` và plugin tại
`plugins/quantritaichinh-content/`. Trong ChatGPT web không có shell, một
prompt thường không tự cài plugin từ repo GitHub private được; khi đó cần
admin workspace nhập marketplace từ GitHub, hoặc dùng Plugin Creator rồi bấm
Install trong Plugins Directory.

### Cách 1: marketplace local trong repo này

Cấu trúc repo đi kèm:

```text
.agents/plugins/marketplace.json
plugins/quantritaichinh-content/
```

Mở repo bằng ChatGPT desktop/Codex, khởi động lại ứng dụng, vào Plugins Directory,
chọn marketplace **Quản Trị Tài Chính** và cài
**Quản Trị Tài Chính**. Với Codex CLI, có thể thêm marketplace local bằng:

```bash
codex plugin marketplace add /duong/dan/quantritaichinh-content-plugin
```

### Cách 2: tải ZIP skills-only

Dùng tệp `quantritaichinh-content-0.1.7.zip` đi kèm bản phát hành và tải lên
theo luồng tạo plugin/skills-only mà tài khoản ChatGPT của bạn hỗ trợ. ZIP chứa
một thư mục plugin với `plugin.json` ở gốc, bản tương thích
`.codex-plugin/plugin.json` và thư mục `skills/`.

### Cách 3: dùng skill độc lập

Sao chép từng thư mục trong `skills/` vào thư mục skill cá nhân mà ứng dụng của
bạn hỗ trợ, ví dụ `~/.agents/skills/`. Cách này không cần manifest plugin.

## Prompt mẫu

- “Lên 8 chủ đề bài viết cho quantritaichinh.vn trong tháng tới, tránh trùng bài
  đã đăng và xếp theo hạn nộp thuế.”
- “Cào danh mục bài công khai trên quantritaichinh.vn, kiểm tra chủ đề quyết
  toán thuế TNCN đã có bài chưa.”
- “Tìm văn bản gốc về [chính sách], lập sổ nguồn rồi viết bài giải thích cho
  doanh nghiệp nhỏ theo giọng văn A1.”
- “Viết bài hạch toán [nghiệp vụ], có chứng từ, bút toán, ví dụ số và lỗi
  thường gặp.”
- “Chuyển bản nháp này thành gói đăng Joomla: slug, meta description, chuyên
  mục, thẻ, link nội bộ, CTA và HTML sạch.”

## Quyền và dữ liệu

Plugin không có MCP server, hook, khóa API hay thông tin đăng nhập. Script chỉ
chạy khi người dùng hoặc quy trình yêu cầu thu thập/kiểm tra dữ liệu, và chỉ truy
cập URL công khai theo giới hạn nêu trên. Plugin không tự đăng bài lên Joomla.
