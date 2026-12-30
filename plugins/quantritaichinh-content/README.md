# Quản Trị Tài Chính — plugin viết nội dung

Plugin skills-only cho ChatGPT/Codex, dùng để lên chủ đề, thu thập và kiểm
chứng nguồn công khai, viết bài chuyên môn gốc cho
[quantritaichinh.vn](https://quantritaichinh.vn) và chuẩn bị bản nháp sẵn sàng
đăng Joomla.

Giọng văn chuẩn lấy từ bài mẫu A1 đã duyệt ngày 30/12/2026: chuyên gia thực
hành, nói thẳng, không dùng “anh/chị”, không giật tít, có căn cứ văn bản, bảng
tình huống, ví dụ số, checklist, FAQ khi cần và một CTA dịch vụ.

**Hướng dẫn sử dụng đầy đủ: [HUONG-DAN-SU-DUNG.md](HUONG-DAN-SU-DUNG.md)**
(bản sao đi kèm gói plugin; bản gốc ở `docs/HUONG-DAN-SU-DUNG.md` trong repo).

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

Plugin có ba script, mỗi script có bản Python (`.py`) và bản Node.js 18+ (`.mjs`) cùng giao diện CLI, chỉ dùng thư viện chuẩn, không cần cài thêm gói. Launcher `.sh` (macOS/Linux), `.ps1` và `.cmd` (Windows) tự dò Python 3 trước, không có thì dùng Node:

1. Cào danh mục bài công khai để kiểm tra trùng chủ đề:

   ```bash
   ./skills/qttc-topic-planner/scripts/site_inventory.sh \
     --start-url https://quantritaichinh.vn \
     --max-pages 80 --delay 1.0 --output inventory.csv
   ```

2. Tải một nguồn công khai và lưu siêu dữ liệu kiểm chứng:

   ```bash
   ./skills/qttc-source-check/scripts/fetch_source.sh \
     "https://example.gov.vn/van-ban" \
     --output-dir sources --max-bytes 5000000
   ```

3. Kiểm tra hình thức bản nháp Markdown:

   ```bash
   ./skills/qttc-joomla-publisher/scripts/validate_article.sh bai-viet.md
   ```

Giới hạn an toàn: chỉ dữ liệu công khai; tôn trọng robots.txt; giới hạn số
trang, dung lượng và tốc độ; không đăng nhập, không vượt captcha/paywall, không
thu thập dữ liệu cá nhân không cần thiết, không sao chép bài báo để đăng lại.
Hướng dẫn đầy đủ nằm trong
`skills/qttc-source-check/references/data-collection.md`.

## Cài đặt

Mỗi client có hai cách: chạy lệnh CLI, hoặc nếu chỉ dùng app desktop thì copy
prompt dán vào agent trong app để agent tự chạy các lệnh đó. Điều kiện chung:
máy cài đặt phải có quyền đọc repo
`phu-nam-hai-jsco/quantritaichinh-content-plugin` trên GitHub. Agent chỉ được
báo cài xong khi lệnh kiểm chứng cho thấy plugin đã cài và đang bật; lỗi xác
thực hoặc không có quyền đọc repo thì dừng và báo đúng lỗi, không tự đổi repo.

### Codex / ChatGPT desktop

CLI:

```bash
codex plugin marketplace add git@github.com:phu-nam-hai-jsco/quantritaichinh-content-plugin.git --ref main
codex plugin add quantritaichinh-content@quantritaichinh
codex plugin list --marketplace quantritaichinh --json
```

Chỉ dùng app desktop, copy prompt này dán vào Codex:

```text
Hãy cài plugin Quản Trị Tài Chính từ repo GitHub
phu-nam-hai-jsco/quantritaichinh-content-plugin. Chạy lần lượt:
1. codex plugin marketplace add git@github.com:phu-nam-hai-jsco/quantritaichinh-content-plugin.git --ref main
2. codex plugin add quantritaichinh-content@quantritaichinh
3. codex plugin list --marketplace quantritaichinh --json
Chỉ báo đã cài xong khi bước 3 cho thấy installed=true và enabled=true.
Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo, dừng và báo đúng lỗi,
không tự đổi sang repo khác.
```

ChatGPT web không có shell nên prompt thường không tự cài được; cần admin
workspace nhập marketplace từ GitHub, hoặc dùng Plugin Creator rồi bấm Install
trong Plugins Directory.

### Claude Code

CLI:

```bash
claude plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
claude plugin install quantritaichinh-content@quantritaichinh
claude plugin list
```

Chỉ dùng app desktop, copy prompt này dán vào Claude:

```text
Hãy cài plugin Quản Trị Tài Chính từ repo GitHub
phu-nam-hai-jsco/quantritaichinh-content-plugin. Chạy lần lượt:
1. claude plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
2. claude plugin install quantritaichinh-content@quantritaichinh
3. claude plugin list
Chỉ báo đã cài xong khi bước 3 cho thấy quantritaichinh-content@quantritaichinh
ở trạng thái enabled. Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo,
dừng và báo đúng lỗi, không tự đổi sang repo khác.
```

### GitHub Copilot

CLI:

```bash
copilot plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
```

Sau đó mở Copilot CLI, gõ `/plugin` và cài
`quantritaichinh-content@quantritaichinh` trong trình quản lý plugin.

Chỉ dùng VS Code, copy prompt này dán vào Copilot Chat ở chế độ Agent:

```text
Hãy cài plugin Quản Trị Tài Chính từ repo GitHub
phu-nam-hai-jsco/quantritaichinh-content-plugin. Chạy lệnh:
copilot plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
Sau đó hướng dẫn tôi mở /plugin để cài
quantritaichinh-content@quantritaichinh, hoặc thêm repo này vào setting
chat.plugins.marketplaces trong VS Code rồi cài từ Agent Customizations >
Plugins. Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo, dừng và báo
đúng lỗi, không tự đổi sang repo khác.
```

### Antigravity (AGY)

CLI, sau khi clone repo:

```bash
agy plugin validate --strict ./plugins/quantritaichinh-content
agy plugin install ./plugins/quantritaichinh-content
agy plugin list
```

Chỉ dùng app desktop, copy prompt này dán vào Antigravity:

```text
Hãy cài plugin Quản Trị Tài Chính từ repo GitHub
phu-nam-hai-jsco/quantritaichinh-content-plugin. Clone repo về máy, rồi chạy
lần lượt trong thư mục repo:
1. agy plugin validate --strict ./plugins/quantritaichinh-content
2. agy plugin install ./plugins/quantritaichinh-content
3. agy plugin list
Chỉ báo đã cài xong khi bước 3 liệt kê quantritaichinh-content đang bật.
Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo, dừng và báo đúng lỗi,
không tự đổi sang repo khác.
```

Cách thủ công trong app: đặt thư mục `plugins/quantritaichinh-content/` vào
`.agents/plugins/` của workspace để dùng riêng cho project, hoặc vào
`~/.gemini/config/plugins/` để dùng toàn cục.

### Microsoft Copilot (Microsoft 365 Copilot Cowork)

Đây là Microsoft Copilot trong Microsoft 365, khác GitHub Copilot ở mục trên.
Gói app M365 nằm ở `microsoft-copilot/` (manifest Teams v1.28, icon và 9
skill), đóng gói bằng `python3 tests/package_m365.py` thành
`dist/quantritaichinh-content-m365-<version>.zip`. Người dùng cần giấy phép
Microsoft 365 Copilot; gói chưa được kiểm chứng trên tenant thật.

Bản Cowork không kèm script vì Cowork không chạy script local: các skill vẫn
áp dụng quy trình và hướng dẫn kiểm chứng nguồn bằng công cụ duyệt web của
Copilot, nhưng không cào danh mục bài hay tải nguồn bằng script như bản cài
trên máy cá nhân.

Cài thử cá nhân bằng Microsoft 365 Agents Toolkit CLI:

```bash
npm install -g @microsoft/m365agentstoolkit-cli
atk auth login
atk install --file-path ./dist/quantritaichinh-content-m365-0.3.1.zip --scope Personal
```

Phát hành cho tổ chức: admin tải ZIP lên Microsoft 365 admin center > Manage
apps > Upload custom app > Add agent; plugin xuất hiện trong Cowork > Sources
& Skills > Plugins ở mục Discover.

Chỉ dùng app desktop, copy prompt này dán vào agent có quyền chạy lệnh trên
máy đã đăng nhập tenant:

```text
Hãy cài plugin Quản Trị Tài Chính cho Microsoft 365 Copilot Cowork từ repo
GitHub phu-nam-hai-jsco/quantritaichinh-content-plugin. Clone repo, chạy
python3 tests/package_m365.py để tạo ZIP trong dist/, rồi chạy:
atk install --file-path ./dist/quantritaichinh-content-m365-0.3.1.zip --scope Personal
Chỉ báo đã cài xong khi lệnh trả về TitleId và AppId. Nếu thiếu giấy phép
Microsoft 365 Copilot, chưa đăng nhập tenant hoặc không có quyền, dừng và
báo đúng lỗi.
```

### Cài từ thư mục local hoặc ZIP

Đã có sẵn repo trên máy thì thêm marketplace bằng đường dẫn local thay cho địa
chỉ GitHub, ví dụ `codex plugin marketplace add /duong/dan/repo` hoặc
`claude plugin marketplace add /duong/dan/repo`. Tệp ZIP skills-only đóng gói
bằng `python3 tests/package_plugin.py` vào `dist/`, tải lên theo luồng tạo
plugin mà tài khoản của bạn hỗ trợ.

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
