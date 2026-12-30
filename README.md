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
TanNhatCMS/quantritaichinh-content-plugin. Chạy lần lượt:
1. codex plugin marketplace add git@github.com:TanNhatCMS/quantritaichinh-content-plugin.git --ref main
2. codex plugin add quantritaichinh-content@quantritaichinh
3. codex plugin list --marketplace quantritaichinh --json
Chỉ báo đã cài xong khi kết quả bước 3 cho thấy plugin installed=true và
enabled=true. Nếu lỗi xác thực GitHub hoặc không có quyền đọc repo private,
hãy dừng và báo đúng lỗi, không tự đổi sang repo khác.
```

Sau khi repo được chuyển sang org `phu-nam-hai-jsco`, thay
`TanNhatCMS/quantritaichinh-content-plugin` trong prompt bằng
`phu-nam-hai-jsco/quantritaichinh-content-plugin`.

Đóng gói ZIP skills-only:

```bash
python3 tests/package_plugin.py
```

Tệp ZIP được tạo trong `dist/`.
