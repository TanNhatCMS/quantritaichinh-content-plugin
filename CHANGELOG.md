# Changelog

## 0.3.2 - 2026-12-30

- Tài liệu hướng dẫn thêm mục ném link repo cho agent tự cài, gồm prompt cho agent có shell, ChatGPT web qua Plugin Creator và Gemini web.

## 0.3.1 - 2026-12-30

- Thêm tài liệu hướng dẫn sử dụng đầy đủ `docs/HUONG-DAN-SU-DUNG.md`, kèm bản sao trong gói plugin và liên kết từ hai README.

## 0.3.0 - 2026-12-30

- Thẻ chờ xác minh có kiểu `[CẦN BỔ SUNG]`, `[CẦN KIỂM TRA HIỆU LỰC]`, `[CẦN XÁC MINH]`; script kiểm tra bản nháp chặn bài còn thẻ.
- Phân vùng dữ liệu xanh/vàng/đỏ, ẩn danh dữ liệu khách hàng và chống tiêm lệnh từ tài liệu nguồn trong skill kiểm chứng nguồn và các skill viết bài.
- Cổng kiểm tra bốn lớp, thẩm định đối kháng và biên bản bàn giao trong quy trình biên tập; khung prompt giao việc sáu thành phần.
- References mới cho kế toán (checklist khóa sổ), quản trị tài chính (mẫu dòng tiền 13 tuần) và nhân sự (checklist rà soát lương/bảo hiểm).
- Evals hồi quy ba trường hợp, ca tiêm lệnh/ẩn danh và chỉ số chất lượng.

## 0.2.0 - 2026-12-30

- Thêm gói Microsoft 365 Copilot Cowork (`microsoft-copilot/`, manifest Teams v1.28, 9 skill, không kèm script), PRIVACY.md, TERMS.md và script đóng gói `tests/package_m365.py`.

## 0.1.9 - 2026-12-30

- Thêm bản Node.js 18+ (`.mjs`) cho ba script và launcher đa nền tảng `.sh`/`.ps1`/`.cmd` tự chọn Python 3 hoặc Node.

## 0.1.8 - 2026-12-30

- README có hướng dẫn cài bằng CLI và prompt copy-dán cho agent tự cài trên app desktop của Codex, Claude, Copilot và AGY.

## 0.1.7 - 2026-12-30

- Thêm skill `qttc-editorial-workflow` điều phối quy trình biên tập với hai cổng kiểm tra.

## 0.1.6 - 2026-12-30

- Bổ sung `license: MIT` cho 8 skill, `compatibility` cho 3 skill có script và `agents/openai.yaml` cho từng skill.

## 0.1.5 - 2026-12-30

- Thêm LICENSE MIT và khai báo `license: MIT` trong mọi manifest.

## 0.1.4 - 2026-12-30

- Thêm hỗ trợ Claude Code (`.claude-plugin/plugin.json`, marketplace
  `.claude-plugin/marketplace.json`).
- Thêm hỗ trợ GitHub Copilot (marketplace `.github/plugin/marketplace.json`,
  plugin Agent Plugins 1.0 dùng chung).
- Thêm hỗ trợ Antigravity/AGY (`.antigravity-plugin/plugin.json`).
- Validator kiểm tra khớp name/version giữa mọi manifest và marketplace.

## 0.1.3 - 2026-12-30

- Thêm skill `qttc-setup` riêng cho onboarding sau khi cài.

## 0.1.2 - 2026-12-30

- Trỏ metadata và prompt cài đặt về org `phu-nam-hai-jsco`.

## 0.1.1 - 2026-12-30

- Thêm icon `logo` và `composerIcon`, hướng dẫn cài bằng một prompt.

## 0.1.0 - 2026-12-30

- Bảy skill đầu tiên: lên chủ đề, thuế, kế toán, quản trị tài chính, nhân sự,
  kiểm chứng nguồn và xuất bản Joomla, kèm ba script thu thập/kiểm tra dữ liệu.
