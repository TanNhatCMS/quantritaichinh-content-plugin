# quantritaichinh-content-plugin

Repo chứa plugin **Quản Trị Tài Chính** cho ChatGPT/Codex và marketplace local
để cài thử.

- Plugin: `plugins/quantritaichinh-content/`
- Marketplace local: `.agents/plugins/marketplace.json`
- Hướng dẫn sử dụng: `plugins/quantritaichinh-content/README.md`
- Kiểm thử cấu trúc: `python3 tests/validate_plugin.py`
- Prompt đánh giá thủ công: `evals/prompts.md`

## Cài bằng một prompt trong Codex

Dán prompt sau vào Codex desktop hoặc Codex CLI trên máy có khóa SSH GitHub
với quyền đọc repo private này. Codex sẽ tự thêm marketplace, cài plugin và
kiểm chứng kết quả:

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

Đóng gói ZIP skills-only:

```bash
python3 tests/package_plugin.py
```

Tệp ZIP được tạo trong `dist/`.

## Cài trên Claude Code, Copilot và Antigravity (AGY)

Repo là marketplace đa client: Codex đọc `.agents/plugins/marketplace.json`,
Claude Code đọc `.claude-plugin/marketplace.json`, GitHub Copilot đọc
`.github/plugin/marketplace.json`. Plugin dùng chung `plugin.json` chuẩn
Agent Plugins 1.0 và `skills/`, kèm manifest riêng
`.codex-plugin/plugin.json`, `.claude-plugin/plugin.json` và
`.antigravity-plugin/plugin.json`.

Claude Code:

```bash
claude plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
claude plugin install quantritaichinh-content@quantritaichinh
```

GitHub Copilot CLI:

```bash
copilot plugin marketplace add phu-nam-hai-jsco/quantritaichinh-content-plugin
```

Sau đó mở Copilot CLI và cài `quantritaichinh-content@quantritaichinh` trong
trình quản lý plugin (`/plugin`). Trong VS Code, thêm repo này vào
`chat.plugins.marketplaces` rồi cài từ Agent Customizations > Plugins.

Antigravity (AGY): clone repo rồi cài thư mục plugin, hoặc đặt thư mục
`plugins/quantritaichinh-content/` vào `.agents/plugins/` của workspace hay
`~/.gemini/config/plugins/` để dùng toàn cục:

```bash
agy plugin validate --strict ./plugins/quantritaichinh-content
agy plugin install ./plugins/quantritaichinh-content
agy plugin list
```
