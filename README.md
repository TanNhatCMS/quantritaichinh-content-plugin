# quantritaichinh-content-plugin

Repo chứa plugin **Quản Trị Tài Chính** cho ChatGPT/Codex và marketplace local
để cài thử.

- Plugin: `plugins/quantritaichinh-content/`
- Marketplace local: `.agents/plugins/marketplace.json`
- **Hướng dẫn sử dụng đầy đủ: [docs/HUONG-DAN-SU-DUNG.md](docs/HUONG-DAN-SU-DUNG.md)**
- README plugin: `plugins/quantritaichinh-content/README.md`
- Kiểm thử cấu trúc: `python3 tests/validate_plugin.py`
- Prompt đánh giá thủ công: `evals/prompts.md`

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
