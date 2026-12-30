# quantritaichinh-content-plugin

Repo chứa plugin **Quản Trị Tài Chính** cho ChatGPT/Codex và marketplace local
để cài thử.

- Plugin: `plugins/quantritaichinh-content/`
- Marketplace local: `.agents/plugins/marketplace.json`
- Hướng dẫn sử dụng: `plugins/quantritaichinh-content/README.md`
- Kiểm thử cấu trúc: `python3 tests/validate_plugin.py`
- Prompt đánh giá thủ công: `evals/prompts.md`

Đóng gói ZIP skills-only:

```bash
python3 tests/package_plugin.py
```

Tệp ZIP được tạo trong `dist/`.
